import crypto from 'node:crypto';
import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const crmAdapter = require('../../backend/services/crmAdapter');

const TEST_PORT = 3101;
const BASE_URL = 'http://localhost:' + TEST_PORT;

describe('crmAdapter HMAC verification', () => {
  it('accepts valid HMAC-SHA256 signatures and rejects tampered payloads', () => {
    process.env.CRM_WEBHOOK_SECRET = 'unit_test_secret';
    const rawBody = Buffer.from(JSON.stringify({ sessionId: 's1', text: 'hello' }));
    const validSig = 'sha256=' + crypto.createHmac('sha256', 'unit_test_secret').update(rawBody).digest('hex');

    expect(crmAdapter.verifyWebhookSignature(rawBody, validSig)).toBe(true);
    expect(crmAdapter.verifyWebhookSignature(Buffer.from('tampered'), validSig)).toBe(false);
    expect(crmAdapter.verifyWebhookSignature(rawBody, 'sha256=deadbeef')).toBe(false);
    delete process.env.CRM_WEBHOOK_SECRET;
  });
});

describe('Express backend API (CRM_MOCK=true)', () => {
  let proc: ChildProcess | null = null;

  beforeAll(async () => {
    const backendDir = path.resolve(process.cwd(), 'backend');
    proc = spawn(process.execPath, ['index.js'], {
      cwd: backendDir,
      env: {
        ...process.env,
        PORT: String(TEST_PORT),
        CRM_MOCK: 'true',
        CRM_WEBHOOK_SECRET: '',
      },
      stdio: 'ignore',
    });

    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(BASE_URL + '/api/booking/slots');
        if (res.ok) return;
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error('Backend failed to start on port ' + TEST_PORT);
  });

  afterAll(() => {
    if (proc && !proc.killed) {
      proc.kill('SIGKILL');
    }
  });

  it('returns available slots and fallback flag false in mock mode', async () => {
    const res = await fetch(BASE_URL + '/api/booking/slots?days=7');
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.fallback).toBe(false);
    expect(data.nearestSlot?.time).toBeTruthy();
    expect(data.days.length).toBeGreaterThan(0);
  });

  it('validates booking payload and persists valid bookings', async () => {
    const badRes = await fetch(BASE_URL + '/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer: { name: '', phone: '123' } }),
    });
    expect(badRes.status).toBe(400);

    const goodRes = await fetch(BASE_URL + '/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: 'ru',
        customer: { name: 'Иван', phone: '+995591000222', preferWhatsapp: true },
        vehicle: { brand: 'Toyota', model: 'Prius 2018' },
        booking: { date: '2026-12-08', time: '10:30', serviceIds: ['complex_diagnostics'] },
      }),
    });
    expect(goodRes.status).toBe(200);
    const data = await goodRes.json();
    expect(data.ok).toBe(true);
    expect(data.crmBookingId).toMatch(/^MOCK-/);
  });

  it('persists chat session, visitor message, CRM webhook reply, and history', async () => {
    const sessionToken = 'vitest_sess_' + Date.now();

    const sessRes = await fetch(BASE_URL + '/api/chat/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionToken, phone: '+995591000333', lang: 'ru' }),
    });
    expect(sessRes.status).toBe(200);

    const msgRes = await fetch(BASE_URL + '/api/chat/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionToken,
        messageId: 'vmsg_1',
        phone: '+995591000333',
        lang: 'ru',
        text: 'Сколько стоит замена ШРУСа?',
      }),
    });
    expect(msgRes.status).toBe(200);

    const whRes = await fetch(BASE_URL + '/api/webhooks/crm/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: sessionToken,
        sender: 'manager',
        managerName: 'Александр',
        text: 'От 120 лари в зависимости от стороны.',
      }),
    });
    expect(whRes.status).toBe(200);

    const histRes = await fetch(BASE_URL + '/api/chat/history?sessionToken=' + encodeURIComponent(sessionToken));
    expect(histRes.status).toBe(200);
    const hist = await histRes.json();
    expect(hist.messages.length).toBeGreaterThanOrEqual(2);
    expect(hist.messages.some((m: any) => m.sender === 'visitor' && m.text.includes('ШРУСа'))).toBe(true);
    expect(hist.messages.some((m: any) => m.sender === 'manager' && m.text.includes('120 лари'))).toBe(true);
  });

  it('returns mock promotions when DB is unavailable in CRM_MOCK mode', async () => {
    const res = await fetch(BASE_URL + '/api/promotions');
    expect(res.status).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
  });
});
