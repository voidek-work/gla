# API-контракт интеграции сайта `sto-batumi.ge` с CRM

Документ описывает точный контракт обмена данными между фронтендом (Astro SSG), бэкенд-прослойкой (`backend/` на Express + PostgreSQL) и кастомной CRM автосервиса **Georgia Like Auto**.

---

## 1. Общие правила и безопасность

- **Базовый URL CRM:** задаётся в переменной окружения `CRM_API_URL` (например, `https://crm.sto-batumi.ge/api/v1`).
- **Режим разработки / моков:** `CRM_MOCK=true` включает типизированные моки (на базе [src/doc/price-09-25.md](../src/doc/price-09-25.md)).
- **Правило актуальности при сборке:** если `CRM_MOCK !== 'true'`, продакшн-сборка (`npm run build`) **обязательно** запрашивает живые данные из CRM. При недоступности CRM или отсутствии `CRM_API_URL` сборка аварийно завершается, чтобы исключить публикацию устаревших цен или настроек.
- **Авторизация исходящих запросов (Сайт/Бэкенд → CRM):**
  `Authorization: Bearer <CRM_API_KEY>`
- **Авторизация входящих вебхуков (CRM → Бэкенд сайта):**
  HMAC-SHA256 подпись сырого тела запроса в заголовке `X-CRM-Signature: sha256=<hex>` с использованием `CRM_WEBHOOK_SECRET`.

---

## 2. Исходящие запросы к CRM (Build-time)

Используются скриптом `src/lib/crm-build.ts` во время `astro build`.

### 2.1. Глобальные настройки сайта
`GET {CRM_API_URL}/site/settings`

**Ответ `200 OK`:**
```json
{
  "hourlyRateGel": 50,
  "phone": "+995 591 545 105",
  "whatsappNumber": "995591545105",
  "address": "112 Nevrestan Shashikashvili, Batumi",
  "partsSiteUrl": "https://parts.sto-batumi.ge",
  "mapsUrl": "https://maps.app.goo.gl/8kb6Kq7EQt6SVVVCA",
  "workingHours": {
    "timezone": "Asia/Tbilisi",
    "days": [1, 2, 3, 4, 5],
    "open": "10:00",
    "close": "19:00",
    "label": {
      "ru": "пн-пт с 10:00 до 19:00",
      "ka": "ორშ-პარ 10:00-19:00",
      "en": "Mon-Fri 10:00 - 19:00"
    }
  },
  "stats": {
    "repairsCount": 10000,
    "liftsCount": 3,
    "warrantyMonths": 6,
    "cashbackMaxPercent": 7
  },
  "portal": {
    "enabled": true,
    "path": "/portal",
    "publicUrl": "https://sto-batumi.ge/portal"
  },
  "booking": {
    "slotStepMinutes": 60,
    "defaultDurationMinutes": 60,
    "minLeadMinutes": 60,
    "quickServiceIds": ["complex_diagnostics", "chassis_diagnostics", "computer_diagnostics", "oil_change_engine"]
  }
}
```

### 2.2. Актуальный прайс-лист
`GET {CRM_API_URL}/site/prices`

**Ответ `200 OK`:**
```json
{
  "updatedAt": "2026-12-08T00:00:00Z",
  "currency": "GEL",
  "items": [
    {
      "id": "cv_joint_front",
      "category": "suspension",
      "name": {
        "ru": "Замена ШРУСа (передняя ось)",
        "ka": "ყუმბარის (შრუსის) შეცვლა (წინა ღერძი)",
        "en": "CV Joint Replacement (Front Axle)"
      },
      "priceMin": 120,
      "priceMax": 120,
      "priceType": "fixed",
      "durationMinutes": 90,
      "isPopular": false,
      "inCalculator": true
    }
  ]
}
```

- Поддерживаемые `category`: `diagnostics`, `maintenance`, `engine`, `suspension`, `transmission`, `brakes`, `electric`, `body_interior`.
- Поддерживаемые `priceType`:
  - `fixed` → `120 ₾`
  - `from` → `от 40 ₾`
  - `range` → `90 – 120 ₾`
  - `per_hour` → `от 50 ₾/час`
  - `negotiable` → `Договорная`

---

## 3. Исходящие запросы к CRM (Runtime, через Express-бэкенд)

### 3.1. Свободные слоты на запись
`GET {CRM_API_URL}/site/slots?from=YYYY-MM-DD&days=14&serviceId=complex_diagnostics`

- Express кэширует ответ на 60 секунд и проксирует его по `GET /api/booking/slots`.
- При ошибке или таймауте (8 сек) Express возвращает `{ nearestSlot: null, days: [], fallback: true }`, чтобы виджет переключился на выбор интервала «Утро / День / Вечер».

**Ответ `200 OK`:**
```json
{
  "nearestSlot": { "date": "2026-12-08", "time": "15:00" },
  "days": [
    {
      "date": "2026-12-08",
      "slots": ["11:00", "15:00", "17:00"]
    }
  ]
}
```

### 3.2. Создание заявки на запись
`POST {CRM_API_URL}/site/bookings`

Express предварительно сохраняет заявку в локальную таблицу `bookings` PostgreSQL (статус `pending`), затем отправляет в CRM:
```json
{
  "externalId": "web-bk-20261208-0042",
  "lang": "ru",
  "sourceUrl": "https://sto-batumi.ge/ru/services/",
  "utm": { "source": "google", "medium": "cpc", "campaign": "batumi_sto" },
  "customer": {
    "name": "Алексей",
    "phone": "+995591000000",
    "preferWhatsapp": true
  },
  "vehicle": {
    "brand": "Toyota",
    "model": "Prius",
    "year": 2018,
    "vin": "JTDKARFU0J3000000"
  },
  "booking": {
    "date": "2026-12-08",
    "time": "15:00",
    "serviceIds": ["complex_diagnostics", "oil_change_engine"],
    "symptom": "Стук в подвеске",
    "estimatedTotalGel": 160,
    "comment": ""
  }
}
```

**Ответ `200 OK`:**
```json
{
  "ok": true,
  "crmBookingId": "CRM-12345",
  "status": "confirmed"
}
```

### 3.3. Отправка сообщения из виджета чата на сайте в CRM
`POST {CRM_API_URL}/site/chat/messages`

```json
{
  "sessionId": "sess_9f8a7b6c",
  "messageId": "msg_1001",
  "phone": "+995591000000",
  "lang": "ru",
  "pageUrl": "https://sto-batumi.ge/ru/brands/",
  "text": "Сколько стоит замена цепи ГРМ на VW Tiguan 2.0?",
  "attachments": [
    { "type": "image", "url": "https://sto-batumi.ge/uploads/chat/chat-1733600000.jpg" }
  ],
  "sendToWhatsapp": true
}
```

**Ответ `200 OK`:**
```json
{
  "ok": true,
  "crmConversationId": "conv_777",
  "crmMessageId": "cmsg_888"
}
```

---

## 4. Входящие вебхуки (CRM → Express-бэкенд сайта)

### 4.1. Ответ менеджера / сообщение из WhatsApp → в чат на сайте
`POST https://sto-batumi.ge/api/webhooks/crm/chat`

```json
{
  "sessionId": "sess_9f8a7b6c",
  "phone": "+995591000000",
  "sender": "manager",
  "managerName": "Александр",
  "text": "Добрый день! Замена цепи ГРМ на 2.0 TSI — 800 ₾. Скиньте VIN для подбора запчастей.",
  "attachments": [],
  "crmMessageId": "cmsg_889",
  "timestamp": "2026-12-08T10:15:30Z"
}
```
Express сохраняет сообщение в `chat_messages` и немедленно доставляет его клиенту через SSE (`GET /api/chat/stream?sessionToken=...`).

### 4.2. Триггер пересборки статики при изменении прайса/настроек
`POST https://sto-batumi.ge/api/webhooks/crm/rebuild`

```json
{
  "reason": "prices_updated"
}
```
Express дебаунсит повторные вызовы (60 сек) и запускает `REBUILD_CMD` (если задана в `.env`).

---

## 5. Переменные окружения (`backend/.env` и сборка)

```env
CRM_MOCK=true
CRM_API_URL=https://crm.sto-batumi.ge/api/v1
CRM_API_KEY=replace_with_crm_bearer_token
CRM_WEBHOOK_SECRET=replace_with_hmac_secret
REBUILD_CMD=
ALLOWED_ORIGINS=http://localhost:4321,https://sto-batumi.ge
```
