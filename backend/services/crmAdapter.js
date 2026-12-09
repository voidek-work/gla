const crypto = require('crypto');
const settings = require('./settings');

const TBILISI_TZ = 'Asia/Tbilisi';

function isMockMode() {
  return settings.getBoolean('CRM_MOCK');
}

function getCrmConfig() {
  return {
    apiUrl: settings.getString('CRM_API_URL').replace(/\/+$/, ''),
    apiKey: settings.getString('CRM_API_KEY'),
    webhookSecret: settings.getString('CRM_WEBHOOK_SECRET'),
    timeoutMs: settings.getNumber('CRM_TIMEOUT_MS'),
  };
}

function getTbilisiNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TBILISI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  let hour = Number(map.hour || '0');
  if (hour === 24) hour = 0;
  const minute = Number(map.minute || '0');

  return {
    ymd: (map.year || '1970') + '-' + (map.month || '01') + '-' + (map.day || '01'),
    minutes: hour * 60 + minute,
  };
}

function addDaysYmd(ymd, deltaDays) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''));
  if (!m) return ymd;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays, 12, 0, 0));
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return y + '-' + mo + '-' + d;
}

function parseSlotMinutes(timeHm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(timeHm || '').trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function filterFutureSlots(data, now = new Date(), minLeadMinutes = settings.getNumber('SLOTS_MIN_LEAD_MINUTES')) {
  const today = getTbilisiNow(now);
  const rawDays = Array.isArray(data && data.days) ? data.days : [];
  const filteredDays = [];

  for (const day of rawDays) {
    if (!day || !day.date || day.date < today.ymd) continue;
    const rawSlots = Array.isArray(day.slots) ? day.slots : [];
    const slots = rawSlots.filter((slot) => {
      if (day.date > today.ymd) return true;
      const mins = parseSlotMinutes(slot);
      return mins !== null && mins > today.minutes + minLeadMinutes;
    });
    if (slots.length > 0) {
      filteredDays.push({ ...day, slots });
    }
  }

  const first = filteredDays[0];
  return {
    ...(data || {}),
    days: filteredDays,
    nearestSlot: first ? { date: first.date, time: first.slots[0] } : null,
  };
}

function generateMockSlots(daysCount = 14, now = new Date(), minLeadMinutes = settings.getNumber('SLOTS_MIN_LEAD_MINUTES')) {
  const days = [];
  const today = getTbilisiNow(now);
  const baseSlots = ['10:30', '12:00', '15:00', '17:00'];
  let offset = 0;

  while (days.length < daysCount && offset < 35) {
    const dateStr = addDaysYmd(today.ymd, offset);
    offset++;

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    const utcMid = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
    const dayOfWeek = utcMid.getUTCDay();

    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const slots = baseSlots.filter((slot) => {
        if (dateStr > today.ymd) return true;
        const mins = parseSlotMinutes(slot);
        return mins !== null && mins > today.minutes + minLeadMinutes;
      });
      if (slots.length > 0) {
        days.push({ date: dateStr, slots });
      }
    }
  }

  const first = days[0];
  return {
    nearestSlot: first ? { date: first.date, time: first.slots[0] } : null,
    days,
    fallback: false,
  };
}

async function fetchCrmJson(path, options = {}) {
  const { apiUrl, apiKey, timeoutMs } = getCrmConfig();
  if (!apiUrl) {
    throw new Error('CRM_API_URL is not configured');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 8000);
  try {
    const res = await fetch(apiUrl + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey,
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error('CRM HTTP ' + res.status);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getSlots({ from, days = 14, serviceId }) {
  if (isMockMode()) {
    return generateMockSlots(Number(days) || 14);
  }

  const qs = new URLSearchParams({
    from: from || getTbilisiNow().ymd,
    days: String(days || 14),
  });
  if (serviceId) qs.set('serviceId', String(serviceId));

  const crmResult = await fetchCrmJson('/site/slots?' + qs.toString(), { method: 'GET' });
  return filterFutureSlots(crmResult);
}

async function createBooking(payload) {
  if (isMockMode()) {
    return {
      ok: true,
      crmBookingId: 'MOCK-' + Math.floor(10000 + Math.random() * 90000),
      status: 'confirmed',
    };
  }
  return fetchCrmJson('/site/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function sendChatMessage(payload) {
  if (isMockMode()) {
    return {
      ok: true,
      crmConversationId: 'mock_conv_' + payload.sessionId,
      crmMessageId: 'mock_cmsg_' + Date.now(),
    };
  }
  return fetchCrmJson('/site/chat/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

function verifyWebhookSignature(rawBody, signatureHeader) {
  const { webhookSecret } = getCrmConfig();
  if (!webhookSecret) {
    return isMockMode();
  }
  if (!rawBody || !signatureHeader) return false;

  const expected = 'sha256=' + crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signatureHeader)));
  } catch (_) {
    return false;
  }
}

async function testConnection() {
  const { apiUrl } = getCrmConfig();
  if (isMockMode()) {
    return {
      ok: true,
      mock: true,
      apiUrl,
      message: 'Включён Mock-режим (запросы в реальную CRM отключены)',
    };
  }

  const startedAt = Date.now();
  try {
    await fetchCrmJson('/site/settings', { method: 'GET' });
    const slots = await fetchCrmJson('/site/slots?days=3', { method: 'GET' });
    return {
      ok: true,
      mock: false,
      apiUrl,
      latencyMs: Date.now() - startedAt,
      nearestSlot: (slots && slots.nearestSlot) || null,
      message: 'Подключение к CRM успешно',
    };
  } catch (err) {
    return {
      ok: false,
      mock: false,
      apiUrl,
      latencyMs: Date.now() - startedAt,
      error: err.message,
    };
  }
}

module.exports = {
  isMockMode,
  getCrmConfig,
  getSlots,
  filterFutureSlots,
  generateMockSlots,
  testConnection,
  createBooking,
  sendChatMessage,
  verifyWebhookSignature,
};
