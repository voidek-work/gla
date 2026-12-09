const express = require('express');
const sseHub = require('../services/sseHub');
const settings = require('../services/settings');
const crmAdapter = require('../services/crmAdapter');
const { formatClientMsg } = require('./chat');

const ALLOWED_BOOKING_STATUSES = new Set(['pending', 'confirmed', 'completed', 'cancelled']);

function createAdminApiRouter(storage) {
  const router = express.Router();

  router.get('/bookings', async (_req, res) => {
    try {
      const bookings = await storage.listBookings(100);
      return res.json({ bookings });
    } catch (err) {
      console.error('[admin/api/bookings] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.post('/bookings/:id/status', async (req, res) => {
    const status = String((req.body && req.body.status) || '').trim();
    if (!ALLOWED_BOOKING_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    try {
      const updated = await storage.updateBookingStatus(Number(req.params.id), status);
      if (!updated) {
        return res.status(404).json({ error: 'Booking not found' });
      }
      return res.json({ ok: true, booking: updated });
    } catch (err) {
      console.error('[admin/api/bookings/status] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.get('/chats', async (_req, res) => {
    try {
      const sessions = await storage.listChatSessions(100);
      return res.json({ sessions });
    } catch (err) {
      console.error('[admin/api/chats] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.get('/chats/:id/messages', async (req, res) => {
    try {
      const session = await storage.getChatSessionById(Number(req.params.id));
      if (!session) {
        return res.status(404).json({ error: 'Chat session not found' });
      }
      const rows = await storage.getChatMessagesBySessionId(session.id);
      return res.json({
        session,
        messages: rows.map(formatClientMsg),
      });
    } catch (err) {
      console.error('[admin/api/chats/messages] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.post('/chats/:id/reply', async (req, res) => {
    const text = String((req.body && req.body.text) || '').trim();
    const defaultName = settings.getString('DEFAULT_MANAGER_NAME') || 'Мастер-приёмщик';
    const managerName = String((req.body && req.body.managerName) || defaultName).trim();
    if (!text) {
      return res.status(400).json({ error: 'Reply text is required' });
    }

    try {
      const session = await storage.getChatSessionById(Number(req.params.id));
      if (!session) {
        return res.status(404).json({ error: 'Chat session not found' });
      }

      const saved = await storage.addChatMessage({
        sessionId: session.id,
        sender: 'manager',
        managerName: managerName || defaultName,
        text,
      });

      const formatted = formatClientMsg(saved);
      sseHub.pushMessage(session.session_token, formatted);
      return res.json({ ok: true, message: formatted });
    } catch (err) {
      console.error('[admin/api/chats/reply] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.get('/settings', (_req, res) => {
    return res.json(settings.getSnapshot());
  });

  router.post('/settings', async (req, res) => {
    try {
      const body = req.body || {};
      const snapshot = await settings.updateSettings(body.values || {}, body.resetKeys || []);
      return res.json({ ok: true, ...snapshot });
    } catch (err) {
      const status = err.statusCode || 500;
      if (status >= 500) {
        console.error('[admin/api/settings] save error:', err);
      }
      return res.status(status).json({ ok: false, error: err.message || 'Failed to save settings' });
    }
  });

  router.post('/settings/reset', async (req, res) => {
    try {
      const body = req.body || {};
      let snapshot;
      if (body.all) {
        snapshot = await settings.resetAll();
      } else if (body.key) {
        snapshot = await settings.resetKey(String(body.key));
      } else {
        return res.status(400).json({ ok: false, error: 'key or all=true is required' });
      }
      return res.json({ ok: true, ...snapshot });
    } catch (err) {
      const status = err.statusCode || 500;
      return res.status(status).json({ ok: false, error: err.message || 'Failed to reset settings' });
    }
  });

  router.post('/settings/test-crm', async (_req, res) => {
    try {
      const result = await crmAdapter.testConnection();
      return res.json(result);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message || 'Test failed' });
    }
  });

  return router;
}

module.exports = { createAdminApiRouter };
