const fs = require('fs');
const path = require('path');

const SETTINGS_SCHEMA = [
  {
    key: 'CRM_MOCK',
    group: 'crm',
    type: 'boolean',
    defaultValue: 'false',
    label: 'Mock-режим CRM',
    description: 'При true бэкенд не отправляет запросы в реальную CRM и отвечает мок-данными.',
  },
  {
    key: 'CRM_API_URL',
    group: 'crm',
    type: 'string',
    format: 'url',
    defaultValue: '',
    label: 'URL CRM API',
    description: 'Базовый адрес API CRM, например https://crm.sto-batumi.ge/api/v1 или http://127.0.0.1:3002/api/v1.',
  },
  {
    key: 'CRM_PORTAL_ORIGIN',
    group: 'crm',
    type: 'string',
    format: 'url',
    defaultValue: '',
    label: 'URL фронтенда ЛК (для прокси /portal)',
    description: 'Опционально: адрес UI Личного кабинета (по умолчанию в dev http://127.0.0.1:5173, в prod — origin CRM_API_URL).',
  },
  {
    key: 'CRM_API_KEY',
    group: 'crm',
    type: 'secret',
    defaultValue: '',
    label: 'API-ключ CRM (Bearer)',
    description: 'Токен авторизации в заголовке Authorization: Bearer ...',
  },
  {
    key: 'CRM_WEBHOOK_SECRET',
    group: 'crm',
    type: 'secret',
    defaultValue: '',
    label: 'HMAC-секрет вебхуков CRM',
    description: 'Ключ для проверки подписи X-CRM-Signature (sha256=...) от CRM.',
  },
  {
    key: 'CRM_TIMEOUT_MS',
    group: 'crm',
    type: 'number',
    min: 1000,
    max: 60000,
    defaultValue: '8000',
    label: 'Таймаут запросов к CRM (мс)',
    description: 'Допустимый диапазон: от 1000 до 60000 мс.',
  },
  {
    key: 'SLOTS_CACHE_TTL_SEC',
    group: 'booking',
    type: 'number',
    min: 0,
    max: 3600,
    defaultValue: '60',
    label: 'Кэш свободных слотов (сек)',
    description: '0 отключает кэш; диапазон от 0 до 3600 секунд.',
  },
  {
    key: 'SLOTS_MIN_LEAD_MINUTES',
    group: 'booking',
    type: 'number',
    min: 0,
    max: 240,
    defaultValue: '15',
    label: 'Буфер до ближайшего слота сегодня (мин)',
    description: 'За сколько минут до начала сегодняшнего слота скрывать его на сайте.',
  },
  {
    key: 'DEFAULT_MANAGER_NAME',
    group: 'system',
    type: 'string',
    defaultValue: 'Мастер-приёмщик',
    label: 'Имя мастера по умолчанию в чате',
    description: 'Подставляется в ответ менеджера, если имя не указано явно.',
  },
  {
    key: 'ALLOWED_ORIGINS',
    group: 'system',
    type: 'string',
    defaultValue: 'http://localhost:4321,https://sto-batumi.ge',
    label: 'Разрешённые CORS origins',
    description: 'Список доменов через запятую, которым разрешены кросс-доменные запросы.',
  },
  {
    key: 'REBUILD_CMD',
    group: 'system',
    type: 'string',
    defaultValue: '',
    label: 'Команда пересборки сайта',
    description: 'Shell-команда, запускаемая по вебхуку POST /api/webhooks/crm/rebuild.',
  },
  {
    key: 'REBUILD_DEBOUNCE_SEC',
    group: 'system',
    type: 'number',
    min: 1,
    max: 3600,
    defaultValue: '60',
    label: 'Дебаунс пересборки (сек)',
    description: 'Задержка перед запуском пересборки после вебхука (1–3600 сек).',
  },
];

const SCHEMA_BY_KEY = new Map(SETTINGS_SCHEMA.map((item) => [item.key, item]));

function maskSecret(val) {
  const str = String(val || '');
  if (!str) return '';
  if (str.length <= 8) return '••••';
  return str.slice(0, 4) + '••••' + str.slice(-4);
}

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function validateAndNormalizeValue(def, rawValue) {
  const str = String(rawValue == null ? '' : rawValue).trim();
  if (!str) return '';

  if (def.type === 'boolean') {
    if (str !== 'true' && str !== 'false') {
      throw createValidationError('Поле ' + def.key + ' должно быть true или false.');
    }
    return str;
  }

  if (def.type === 'number') {
    const num = Number(str);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      throw createValidationError('Поле ' + def.key + ' должно быть целым числом.');
    }
    if (typeof def.min === 'number' && num < def.min) {
      throw createValidationError('Поле ' + def.key + ' не может быть меньше ' + def.min + '.');
    }
    if (typeof def.max === 'number' && num > def.max) {
      throw createValidationError('Поле ' + def.key + ' не может быть больше ' + def.max + '.');
    }
    return String(num);
  }

  if (def.format === 'url') {
    let parsed;
    try {
      parsed = new URL(str);
    } catch (_) {
      throw createValidationError('Поле ' + def.key + ' должно содержать корректный http:// или https:// URL.');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw createValidationError('Поле ' + def.key + ' должно начинаться с http:// или https://.');
    }
    return str.replace(/\/+$/, '');
  }

  return str;
}

function createSettingsManager() {
  const overrides = new Map();
  const listeners = new Set();
  let poolRef = null;
  let storageMode = 'file';
  let filePath = process.env.SETTINGS_FILE || path.join(__dirname, '..', 'data', 'settings.json');

  function readJsonFile() {
    overrides.clear();
    try {
      if (!fs.existsSync(filePath)) return;
      const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
      if (!raw.trim()) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          if (SCHEMA_BY_KEY.has(k) && typeof v === 'string' && v !== '') {
            overrides.set(k, v);
          }
        }
      }
    } catch (err) {
      console.warn('[settings] Failed to read settings file:', err.message);
    }
  }

  function writeJsonFile() {
    const obj = {};
    for (const [k, v] of overrides.entries()) {
      obj[k] = v;
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  }

  function notifyListeners(changedKeys) {
    for (const fn of listeners) {
      try {
        fn(changedKeys);
      } catch (err) {
        console.warn('[settings] Listener error:', err.message);
      }
    }
  }

  async function init(pool, options = {}) {
    poolRef = pool || null;
    if (options.filePath) {
      filePath = options.filePath;
    } else if (process.env.SETTINGS_FILE) {
      filePath = process.env.SETTINGS_FILE;
    }

    const allowMemory =
      process.env.CRM_MOCK === 'true' || process.env.ALLOW_MEMORY_STORAGE === 'true';
    const preferFile = !poolRef || (allowMemory && process.env.USE_PG_IN_MOCK !== 'true');

    if (preferFile) {
      storageMode = 'file';
      readJsonFile();
      console.log('[settings] Loaded from JSON file (' + overrides.size + ' overrides):', filePath);
      return;
    }

    try {
      let result;
      try {
        result = await poolRef.query('SELECT key, value FROM app_settings');
      } catch (selectErr) {
        if (selectErr && selectErr.code === '42P01') {
          await poolRef.query(
            'CREATE TABLE IF NOT EXISTS app_settings (' +
              'key VARCHAR(64) PRIMARY KEY, ' +
              "value TEXT NOT NULL DEFAULT '', " +
              'updated_at TIMESTAMPTZ DEFAULT NOW()' +
              ')'
          );
          result = await poolRef.query('SELECT key, value FROM app_settings');
        } else {
          throw selectErr;
        }
      }

      const rows = (result && result.rows) || [];
      overrides.clear();
      for (const row of rows) {
        if (SCHEMA_BY_KEY.has(row.key) && row.value !== '') {
          overrides.set(row.key, String(row.value));
        }
      }
      storageMode = 'pg';
      console.log('[settings] Loaded from PostgreSQL (' + overrides.size + ' overrides)');
    } catch (err) {
      if (err && err.code === '42501') {
        const dbUser = process.env.DB_USER || '<DB_USER>';
        console.warn(
          '[settings] PostgreSQL permission denied for schema public (42501). ' +
            'Run as postgres superuser: GRANT USAGE, CREATE ON SCHEMA public TO ' +
            dbUser +
            '; Falling back to JSON file:',
          filePath
        );
      } else {
        console.warn('[settings] PG unavailable, falling back to JSON file (' + filePath + '):', err.message);
      }
      storageMode = 'file';
      readJsonFile();
    }
  }

  function resolve(key) {
    const def = SCHEMA_BY_KEY.get(key);
    const defaultValue = def ? def.defaultValue : '';

    if (overrides.has(key)) {
      return { value: overrides.get(key), source: 'override' };
    }

    const envRaw = process.env[key];
    if (envRaw !== undefined && String(envRaw).trim() !== '') {
      return { value: String(envRaw).trim(), source: 'env' };
    }

    return { value: defaultValue, source: 'default' };
  }

  function getString(key) {
    return resolve(key).value;
  }

  function getBoolean(key) {
    return resolve(key).value === 'true';
  }

  function getNumber(key) {
    const val = Number(resolve(key).value);
    if (Number.isFinite(val)) return val;
    const def = SCHEMA_BY_KEY.get(key);
    return def ? Number(def.defaultValue) || 0 : 0;
  }

  async function persistChanges(nextSetMap, deleteKeys) {
    if (storageMode === 'pg' && poolRef) {
      for (const [k, v] of nextSetMap.entries()) {
        await poolRef.query(
          'INSERT INTO app_settings (key, value, updated_at) VALUES ($1, $2, NOW()) ' +
            'ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()',
          [k, v]
        );
      }
      if (deleteKeys.length > 0) {
        await poolRef.query('DELETE FROM app_settings WHERE key = ANY($1::text[])', [deleteKeys]);
      }
      return;
    }

    writeJsonFile();
  }

  async function updateSettings(values = {}, resetKeys = []) {
    const resetSet = new Set(Array.isArray(resetKeys) ? resetKeys.map(String) : []);
    const validatedSets = new Map();
    const toDelete = [];

    for (const def of SETTINGS_SCHEMA) {
      const key = def.key;
      const inReset = resetSet.has(key);
      const hasInput = Object.prototype.hasOwnProperty.call(values, key);

      if (inReset) {
        if (overrides.has(key)) {
          toDelete.push(key);
        }
        continue;
      }

      if (!hasInput) continue;

      const raw = values[key];
      const str = String(raw == null ? '' : raw).trim();

      if (def.type === 'secret' && str === '') {
        continue;
      }

      if (str === '') {
        if (overrides.has(key)) {
          toDelete.push(key);
        }
        continue;
      }

      const normalized = validateAndNormalizeValue(def, str);
      validatedSets.set(key, normalized);
    }

    for (const key of toDelete) {
      overrides.delete(key);
    }
    for (const [key, val] of validatedSets.entries()) {
      overrides.set(key, val);
    }

    await persistChanges(validatedSets, toDelete);

    const changedKeys = [...validatedSets.keys(), ...toDelete];
    if (changedKeys.length > 0) {
      notifyListeners(changedKeys);
    }
    return getSnapshot();
  }

  async function resetKey(key) {
    if (!SCHEMA_BY_KEY.has(key)) {
      throw createValidationError('Неизвестный ключ настройки: ' + key);
    }
    if (!overrides.has(key)) {
      return getSnapshot();
    }
    overrides.delete(key);
    await persistChanges(new Map(), [key]);
    notifyListeners([key]);
    return getSnapshot();
  }

  async function resetAll() {
    const keys = Array.from(overrides.keys());
    if (keys.length === 0) {
      return getSnapshot();
    }
    overrides.clear();
    if (storageMode === 'pg' && poolRef) {
      await poolRef.query('DELETE FROM app_settings');
    } else {
      writeJsonFile();
    }
    notifyListeners(keys);
    return getSnapshot();
  }

  function getSnapshot() {
    const items = SETTINGS_SCHEMA.map((def) => {
      const resolved = resolve(def.key);
      const isSecret = def.type === 'secret';
      const rawOverride = overrides.has(def.key) ? overrides.get(def.key) : '';
      const rawEnv = process.env[def.key] !== undefined ? String(process.env[def.key]).trim() : '';

      return {
        key: def.key,
        group: def.group,
        type: def.type,
        format: def.format || null,
        min: typeof def.min === 'number' ? def.min : null,
        max: typeof def.max === 'number' ? def.max : null,
        label: def.label,
        description: def.description,
        source: resolved.source,
        hasOverride: overrides.has(def.key),
        value: isSecret ? maskSecret(resolved.value) : resolved.value,
        overrideValue: isSecret ? maskSecret(rawOverride) : rawOverride,
        envPreview: isSecret ? maskSecret(rawEnv) : rawEnv,
        defaultValue: def.defaultValue,
      };
    });

    return {
      storageMode,
      items,
    };
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    init,
    resolve,
    getString,
    getBoolean,
    getNumber,
    updateSettings,
    resetKey,
    resetAll,
    getSnapshot,
    onChange,
  };
}

const defaultManager = createSettingsManager();

module.exports = {
  ...defaultManager,
  SETTINGS_SCHEMA,
  maskSecret,
  createSettingsManager,
};
