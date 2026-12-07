const crypto = require('crypto');

function isMockMode() {
  return process.env.CRM_MOCK === 'true';
}

function getCrmConfig() {
  return {
    apiUrl: (process.env.CRM_API_URL || '').replace(/\/+$/, ''),
    apiKey: process.env.CRM_API_KEY || '',
    webhookSecret: process.env.CRM_WEBHOOK_SECRET || '',
  };
}

function generateMockSlots(daysCount = 14) {
  const days = [];
  const d = new Date();
  let checked = 0;

  while (days.length < daysCount && checked < 35) {
    checked++;
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = d.toISOString().slice(0, 10);
      days.push({
        date: dateStr,
        slots: ['10:30', '12:00', '15:00', '17:00'],
      });
    }
    d.setDate(d.getDate() + 1);
  }

  const first = days[0];
  return {
    nearestSlot: first ? { date: first.date, time: first.slots[0] } : null,
    days,
    fallback: false,
  };
}

async function fetchCrmJson(path, options = {}) {
  const { apiUrl, apiKey } = getCrmConfig();
  if (!apiUrl) {
    throw new Error('CRM_API_URL is not configured');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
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
    from: from || new Date().toISOString().slice(0, 10),
    days: String(days || 14),
  });
  if (serviceId) qs.set('serviceId', String(serviceId));

  return fetchCrmJson('/site/slots?' + qs.toString(), { method: 'GET' });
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

module.exports = {
  isMockMode,
  getSlots,
  createBooking,
  sendChatMessage,
  verifyWebhookSignature,
};
