import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error JS script module
import { writeDeployEnv } from '../../scripts/write-deploy-env.mjs';

const require = createRequire(import.meta.url);
const crmAdapter = require('../../backend/services/crmAdapter');
const { createSettingsManager } = require('../../backend/services/settings');
const { createPortalProxyMiddleware } = require('../../backend/routes/portalProxy');
const express = require('../../backend/node_modules/express');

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

  it('filters past Tbilisi slots for today and advances nearestSlot', () => {
    const eveningNow = new Date('2026-12-09T13:45:00Z'); // 17:45 Asia/Tbilisi
    const filtered = crmAdapter.filterFutureSlots(
      {
        nearestSlot: { date: '2026-12-09', time: '10:00' },
        days: [
          { date: '2026-12-09', slots: ['10:00', '17:55', '18:30'] },
          { date: '2026-12-10', slots: ['10:00', '11:00'] },
        ],
        fallback: false,
      },
      eveningNow
    );
    expect(filtered.days[0]).toEqual({ date: '2026-12-09', slots: ['18:30'] });
    expect(filtered.nearestSlot).toEqual({ date: '2026-12-09', time: '18:30' });

    const lateNow = new Date('2026-12-09T14:50:00Z'); // 18:50 Asia/Tbilisi
    const mockSlots = crmAdapter.generateMockSlots(3, lateNow);
    expect(mockSlots.days[0].date).toBe('2026-12-10');
    expect(mockSlots.nearestSlot).toEqual({ date: '2026-12-10', time: '10:30' });
  });
});

describe('settings service priority and persistence', () => {
  it('enforces override > env > default priority, preserves secrets, validates, and resets', async () => {
    const tmpFile = path.join(os.tmpdir(), 'gla-unit-settings-' + Date.now() + '.json');
    const prevUrl = process.env.CRM_API_URL;
    const prevMock = process.env.CRM_MOCK;

    try {
      process.env.CRM_MOCK = 'true';
      process.env.CRM_API_URL = 'http://127.0.0.1:3999/api/v1';

      const mgr = createSettingsManager();
      await mgr.init(null, { filePath: tmpFile });

      expect(mgr.resolve('CRM_API_URL')).toEqual({
        value: 'http://127.0.0.1:3999/api/v1',
        source: 'env',
      });
      expect(mgr.resolve('SLOTS_CACHE_TTL_SEC')).toEqual({
        value: '60',
        source: 'default',
      });

      await mgr.updateSettings({
        CRM_API_URL: 'https://override-crm.example.com/api/v1/',
        CRM_API_KEY: 'secret_key_123456',
      });

      expect(mgr.resolve('CRM_API_URL')).toEqual({
        value: 'https://override-crm.example.com/api/v1',
        source: 'override',
      });
      expect(mgr.getString('CRM_API_KEY')).toBe('secret_key_123456');

      // Empty secret input without resetKeys keeps existing secret intact
      await mgr.updateSettings({
        CRM_API_KEY: '',
        SLOTS_CACHE_TTL_SEC: '30',
      });
      expect(mgr.getString('CRM_API_KEY')).toBe('secret_key_123456');
      expect(mgr.getNumber('SLOTS_CACHE_TTL_SEC')).toBe(30);

      // Reload from disk preserves overrides
      const mgrReloaded = createSettingsManager();
      await mgrReloaded.init(null, { filePath: tmpFile });
      expect(mgrReloaded.getString('CRM_API_URL')).toBe('https://override-crm.example.com/api/v1');
      expect(mgrReloaded.getString('CRM_API_KEY')).toBe('secret_key_123456');

      await expect(mgr.updateSettings({ CRM_API_URL: 'not-a-url' })).rejects.toThrow();

      await mgr.resetKey('CRM_API_URL');
      expect(mgr.resolve('CRM_API_URL')).toEqual({
        value: 'http://127.0.0.1:3999/api/v1',
        source: 'env',
      });

      await mgr.resetAll();
      expect(mgr.getString('CRM_API_KEY')).toBe('');
      expect(mgr.resolve('SLOTS_CACHE_TTL_SEC').source).toBe('default');
    } finally {
      if (prevUrl === undefined) delete process.env.CRM_API_URL;
      else process.env.CRM_API_URL = prevUrl;
      if (prevMock === undefined) delete process.env.CRM_MOCK;
      else process.env.CRM_MOCK = prevMock;
      fs.rmSync(tmpFile, { force: true });
    }
  });

  it('uses existing app_settings table via SELECT without CREATE, and falls back to file on 42501', async () => {
    const tmpFile = path.join(os.tmpdir(), 'gla-pg-fallback-' + Date.now() + '.json');
    const prevMock = process.env.CRM_MOCK;
    const prevMem = process.env.ALLOW_MEMORY_STORAGE;

    try {
      process.env.CRM_MOCK = 'false';
      delete process.env.ALLOW_MEMORY_STORAGE;

      const queries: string[] = [];
      const existingTablePool = {
        async query(sql: string) {
          queries.push(sql);
          return { rows: [{ key: 'CRM_API_URL', value: 'https://pg-crm.example.com/api/v1' }] };
        },
      };

      const mgrPg = createSettingsManager();
      await mgrPg.init(existingTablePool, { filePath: tmpFile });
      expect(mgrPg.getSnapshot().storageMode).toBe('pg');
      expect(mgrPg.getString('CRM_API_URL')).toBe('https://pg-crm.example.com/api/v1');
      expect(queries.length).toBe(1);
      expect(queries[0]).toContain('SELECT key, value FROM app_settings');

      // Now simulate PostgreSQL 15+ schema permission denied (42501) on missing table
      fs.writeFileSync(tmpFile, JSON.stringify({ CRM_MOCK: 'true' }), 'utf8');
      const deniedPool = {
        async query(sql: string) {
          if (sql.includes('SELECT')) {
            const err: any = new Error('relation "app_settings" does not exist');
            err.code = '42P01';
            throw err;
          }
          const err: any = new Error('permission denied for schema public');
          err.code = '42501';
          throw err;
        },
      };

      const mgrFallback = createSettingsManager();
      await mgrFallback.init(deniedPool, { filePath: tmpFile });
      expect(mgrFallback.getSnapshot().storageMode).toBe('file');
      expect(mgrFallback.getBoolean('CRM_MOCK')).toBe(true);
    } finally {
      if (prevMock === undefined) delete process.env.CRM_MOCK;
      else process.env.CRM_MOCK = prevMock;
      if (prevMem === undefined) delete process.env.ALLOW_MEMORY_STORAGE;
      else process.env.ALLOW_MEMORY_STORAGE = prevMem;
      fs.rmSync(tmpFile, { force: true });
    }
  });

  it('writes GitHub CRM secrets cleanly into backend/.env.deploy and clears removed keys', () => {
    const tmpDeployEnv = path.join(os.tmpdir(), 'gla-deploy-env-' + Date.now() + '.env');
    try {
      const res1 = writeDeployEnv(
        {
          GH_CRM_API_URL: ' https://crm.sto-batumi.ge/api/v1 ',
          GH_CRM_API_KEY: 'key_abc$123',
          GH_CRM_WEBHOOK_SECRET: 'whsec_xyz',
          GH_CRM_MOCK: 'false',
        },
        tmpDeployEnv
      );
      expect(res1.writtenKeys).toEqual(['CRM_API_URL', 'CRM_API_KEY', 'CRM_WEBHOOK_SECRET', 'CRM_MOCK']);
      const content1 = fs.readFileSync(tmpDeployEnv, 'utf8');
      expect(content1).toContain('CRM_API_URL="https://crm.sto-batumi.ge/api/v1"');
      expect(content1).toContain('CRM_API_KEY="key_abc$123"');
      expect(content1).toContain('CRM_WEBHOOK_SECRET="whsec_xyz"');

      // Re-run after removing CRM_WEBHOOK_SECRET in GitHub Secrets
      const res2 = writeDeployEnv({ GH_CRM_MOCK: 'true' }, tmpDeployEnv);
      expect(res2.writtenKeys).toEqual(['CRM_MOCK']);
      const content2 = fs.readFileSync(tmpDeployEnv, 'utf8');
      expect(content2).toContain('CRM_MOCK="true"');
      expect(content2).not.toContain('CRM_WEBHOOK_SECRET');
    } finally {
      fs.rmSync(tmpDeployEnv, { force: true });
    }
  });
});

describe('Express backend API (CRM_MOCK=true)', () => {
  let proc: ChildProcess | null = null;
  let testSettingsFile = '';

  beforeAll(async () => {
    const backendDir = path.resolve(process.cwd(), 'backend');
    testSettingsFile = path.join(os.tmpdir(), 'gla-e2e-settings-' + Date.now() + '.json');
    proc = spawn(process.execPath, ['index.js'], {
      cwd: backendDir,
      env: {
        ...process.env,
        PORT: String(TEST_PORT),
        CRM_MOCK: 'true',
        CRM_WEBHOOK_SECRET: '',
        SETTINGS_FILE: testSettingsFile,
        ADMIN_USERNAME: 'admin',
        ADMIN_PASSWORD: 'test_admin_pass',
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
    if (testSettingsFile) {
      fs.rmSync(testSettingsFile, { force: true });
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

    const whPhoneRes = await fetch(BASE_URL + '/api/webhooks/crm/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: '995 591-000-333',
        sender: 'manager',
        managerName: 'Александр',
        text: 'Ответ по нормализованному номеру',
      }),
    });
    expect(whPhoneRes.status).toBe(200);

    const histRes = await fetch(BASE_URL + '/api/chat/history?sessionToken=' + encodeURIComponent(sessionToken));
    expect(histRes.status).toBe(200);
    const hist = await histRes.json();
    expect(hist.messages.length).toBeGreaterThanOrEqual(3);
    expect(hist.messages.some((m: any) => m.sender === 'visitor' && m.text.includes('ШРУСа'))).toBe(true);
    expect(hist.messages.some((m: any) => m.sender === 'manager' && m.text.includes('120 лари'))).toBe(true);
    expect(hist.messages.some((m: any) => m.sender === 'manager' && m.text.includes('нормализованному номеру'))).toBe(true);
  });

  it('pushes CRM "typing" events to the chat SSE stream without storing them', async () => {
    const sessionToken = 'vitest_typing_' + Date.now();
    await fetch(BASE_URL + '/api/chat/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionToken, lang: 'ru' }),
    });

    const received: any[] = await new Promise((resolve, reject) => {
      const events: any[] = [];
      const req = http.get(BASE_URL + '/api/chat/stream?sessionToken=' + encodeURIComponent(sessionToken), (res) => {
        res.setEncoding('utf8');
        let buf = '';
        res.on('data', (chunk: string) => {
          buf += chunk;
          const parts = buf.split('\n\n');
          buf = parts.pop() || '';
          for (const p of parts) {
            const line = p.split('\n').find((l) => l.startsWith('data: '));
            if (line) events.push(JSON.parse(line.slice(6)));
          }
          if (events.length >= 1) {
            req.destroy();
            resolve(events);
          }
        });
      });
      req.on('error', (err: any) => (err?.code === 'ECONNRESET' ? null : reject(err)));
      setTimeout(async () => {
        const r = await fetch(BASE_URL + '/api/webhooks/crm/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'typing', sessionId: sessionToken, isTyping: true, managerName: 'Виталий', ttlSec: 8 }),
        });
        expect(r.status).toBe(200);
      }, 300);
      setTimeout(() => reject(new Error('no SSE typing event')), 5000);
    });

    expect(received[0]).toMatchObject({ type: 'typing', isTyping: true, managerName: 'Виталий', ttlSec: 8 });
    const hist = await (await fetch(BASE_URL + '/api/chat/history?sessionToken=' + encodeURIComponent(sessionToken))).json();
    expect(hist.messages.length).toBe(0);
  });

  it('returns mock promotions when DB is unavailable in CRM_MOCK mode', async () => {
    const res = await fetch(BASE_URL + '/api/promotions');
    expect(res.status).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('requires auth for /admin/api and lets admin manage bookings and reply to chat', async () => {
    const unauthRes = await fetch(BASE_URL + '/admin/api/bookings');
    expect(unauthRes.status).toBe(401);

    const loginRes = await fetch(BASE_URL + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: 'admin', password: 'test_admin_pass' }).toString(),
      redirect: 'manual',
    });
    expect(loginRes.status).toBe(302);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    const cookie = setCookie.split(';')[0];
    expect(cookie).toContain('connect.sid=');

    const bookingsRes = await fetch(BASE_URL + '/admin/api/bookings', {
      headers: { Cookie: cookie },
    });
    expect(bookingsRes.status).toBe(200);
    const bookingsJson = await bookingsRes.json();
    expect(bookingsJson.bookings.length).toBeGreaterThanOrEqual(1);
    const bookingId = bookingsJson.bookings[0].id;

    const statusRes = await fetch(BASE_URL + '/admin/api/bookings/' + bookingId + '/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ status: 'confirmed' }),
    });
    expect(statusRes.status).toBe(200);
    const statusJson = await statusRes.json();
    expect(statusJson.booking.sync_status).toBe('confirmed');

    const chatsRes = await fetch(BASE_URL + '/admin/api/chats', {
      headers: { Cookie: cookie },
    });
    expect(chatsRes.status).toBe(200);
    const chatsJson = await chatsRes.json();
    expect(chatsJson.sessions.length).toBeGreaterThanOrEqual(1);
    const chatSession = chatsJson.sessions[0];

    const replyRes = await fetch(BASE_URL + '/admin/api/chats/' + chatSession.id + '/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ text: 'Подъёмник свободен сегодня в 16:00', managerName: 'Александр' }),
    });
    expect(replyRes.status).toBe(200);
    const replyJson = await replyRes.json();
    expect(replyJson.ok).toBe(true);

    const histRes = await fetch(
      BASE_URL + '/api/chat/history?sessionToken=' + encodeURIComponent(chatSession.session_token)
    );
    const histJson = await histRes.json();
    expect(histJson.messages.some((m: any) => m.text.includes('16:00'))).toBe(true);
  });

  it('manages runtime settings over /admin/api/settings and prioritizes them over env', async () => {
    const unauthSettings = await fetch(BASE_URL + '/admin/api/settings');
    expect(unauthSettings.status).toBe(401);

    const loginRes = await fetch(BASE_URL + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: 'admin', password: 'test_admin_pass' }).toString(),
      redirect: 'manual',
    });
    const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];

    const getRes = await fetch(BASE_URL + '/admin/api/settings', {
      headers: { Cookie: cookie },
    });
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.storageMode).toBe('file');
    expect(getJson.items.some((i: any) => i.key === 'CRM_API_URL')).toBe(true);

    // Override CRM_WEBHOOK_SECRET and DEFAULT_MANAGER_NAME above .env
    const newSecret = 'override_whsec_987654321';
    const saveRes = await fetch(BASE_URL + '/admin/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        values: {
          CRM_WEBHOOK_SECRET: newSecret,
          DEFAULT_MANAGER_NAME: 'Георгий',
        },
      }),
    });
    expect(saveRes.status).toBe(200);
    const saveJson = await saveRes.json();
    expect(saveJson.ok).toBe(true);
    const whItem = saveJson.items.find((i: any) => i.key === 'CRM_WEBHOOK_SECRET');
    expect(whItem.source).toBe('override');

    // Webhook must now enforce overridden secret despite CRM_WEBHOOK_SECRET='' in process.env
    const webhookPayload = JSON.stringify({
      phone: '995 591-000-333',
      sender: 'manager',
      text: 'Сообщение с новым HMAC-секретом',
    });
    const unsignedWh = await fetch(BASE_URL + '/api/webhooks/crm/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: webhookPayload,
    });
    expect(unsignedWh.status).toBe(401);

    const validSig = 'sha256=' + crypto.createHmac('sha256', newSecret).update(webhookPayload).digest('hex');
    const signedWh = await fetch(BASE_URL + '/api/webhooks/crm/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CRM-Signature': validSig },
      body: webhookPayload,
    });
    expect(signedWh.status).toBe(200);

    // Test CRM connection endpoint
    const testCrmRes = await fetch(BASE_URL + '/admin/api/settings/test-crm', {
      method: 'POST',
      headers: { Cookie: cookie },
    });
    expect(testCrmRes.status).toBe(200);
    const testCrmJson = await testCrmRes.json();
    expect(testCrmJson.ok).toBe(true);
    expect(testCrmJson.mock).toBe(true);

    // Reset back to .env
    const resetRes = await fetch(BASE_URL + '/admin/api/settings/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ key: 'CRM_WEBHOOK_SECRET' }),
    });
    expect(resetRes.status).toBe(200);
    const resetJson = await resetRes.json();
    const resetWhItem = resetJson.items.find((i: any) => i.key === 'CRM_WEBHOOK_SECRET');
    expect(resetWhItem.hasOverride).toBe(false);
  });

  it('sets security headers, rejects invalid login with 401, and flags session cookie HttpOnly + SameSite=Lax', async () => {
    const badRes = await fetch(BASE_URL + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: 'admin', password: 'wrong_password' }).toString(),
      redirect: 'manual',
    });
    expect(badRes.status).toBe(401);
    expect(badRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(badRes.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(badRes.headers.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');

    const okRes = await fetch(BASE_URL + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: 'admin', password: 'test_admin_pass' }).toString(),
      redirect: 'manual',
    });
    expect(okRes.status).toBe(302);
    const setCookie = okRes.headers.get('set-cookie') || '';
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
  });
});

describe('portalProxy middleware', () => {
  it('proxies /portal UI and /api/v1/portal/* POST/GET requests cleanly without consuming request body', async () => {
    const mockUpstream = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const bodyStr = Buffer.concat(chunks).toString('utf8');
        if (req.url?.startsWith('/portal')) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<html><body>GLA Portal Upstream</body></html>');
          return;
        }
        if (req.url === '/api/v1/portal/config') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ enabled: true, source: 'mock-crm' }));
          return;
        }
        if (req.url === '/api/v1/portal/auth/login' && req.method === 'POST') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ echoed: JSON.parse(bodyStr || '{}') }));
          return;
        }
        res.writeHead(404);
        res.end('Not Found');
      });
    });

    await new Promise<void>((resolve) => mockUpstream.listen(0, '127.0.0.1', () => resolve()));
    const upstreamAddr = mockUpstream.address() as { port: number };
    const upstreamOrigin = `http://127.0.0.1:${upstreamAddr.port}`;

    const proxyApp = express();
    proxyApp.use(
      createPortalProxyMiddleware({
        apiOrigin: upstreamOrigin,
        portalOrigin: upstreamOrigin,
        isDev: false,
      })
    );
    const proxyServer = await new Promise<http.Server>((resolve) => {
      const s = proxyApp.listen(0, '127.0.0.1', () => resolve(s));
    });
    const proxyAddr = proxyServer.address() as { port: number };
    const proxyBase = `http://127.0.0.1:${proxyAddr.port}`;

    try {
      const htmlRes = await fetch(`${proxyBase}/portal?lang=ka`);
      expect(htmlRes.status).toBe(200);
      expect(await htmlRes.text()).toContain('GLA Portal Upstream');

      const cfgRes = await fetch(`${proxyBase}/api/v1/portal/config`);
      expect(cfgRes.status).toBe(200);
      expect(await cfgRes.json()).toEqual({ enabled: true, source: 'mock-crm' });

      const loginRes = await fetch(`${proxyBase}/api/v1/portal/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@sto-batumi.ge', password: 'secret' }),
      });
      expect(loginRes.status).toBe(200);
      expect(await loginRes.json()).toEqual({
        echoed: { email: 'test@sto-batumi.ge', password: 'secret' },
      });
    } finally {
      await new Promise<void>((resolve) => proxyServer.close(() => resolve()));
      await new Promise<void>((resolve) => mockUpstream.close(() => resolve()));
    }
  });
});
