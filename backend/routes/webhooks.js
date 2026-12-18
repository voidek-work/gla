const express = require('express');
const { exec } = require('child_process');
const crmAdapter = require('../services/crmAdapter');
const sseHub = require('../services/sseHub');
const settings = require('../services/settings');
const { formatClientMsg } = require('./chat');

function createWebhooksRouter(storage) {
  const router = express.Router();
  let rebuildTimer = null;

  const verifyMiddleware = (req, res, next) => {
    const sig = req.get('X-CRM-Signature') || '';
    if (!crmAdapter.verifyWebhookSignature(req.rawBody, sig)) {
      console.warn('[webhooks/crm] Invalid HMAC signature on', req.path);
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }
    return next();
  };

  router.post('/chat', verifyMiddleware, async (req, res) => {
    const {
      sessionId,
      phone,
      crmConversationId,
      sender = 'manager',
      managerName,
      text,
      attachments = [],
      crmMessageId,
    } = req.body || {};

    // "Печатает…" indicator from CRM (manager typing or AI-bot preparing a reply) — not stored, only pushed via SSE
    if (req.body && req.body.type === 'typing') {
      try {
        const session = await storage.findSessionByTokenOrPhone({
          sessionToken: sessionId ? String(sessionId) : null,
          phone: phone ? String(phone).trim() : null,
          crmConversationId: crmConversationId ? String(crmConversationId) : null,
        });
        if (!session) {
          return res.status(404).json({ error: 'Chat session not found' });
        }
        const ttlSec = Math.max(3, Math.min(60, Number(req.body.ttlSec) || 8));
        const delivered = sseHub.pushMessage(session.session_token, {
          type: 'typing',
          isTyping: req.body.isTyping !== false,
          managerName: managerName ? String(managerName) : null,
          ttlSec,
        });
        return res.json({ ok: true, delivered });
      } catch (err) {
        console.error('[webhooks/crm/chat] typing error:', err);
        return res.status(500).json({ error: 'Internal Server Error' });
      }
    }

    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    try {
      const session = await storage.findSessionByTokenOrPhone({
        sessionToken: sessionId ? String(sessionId) : null,
        phone: phone ? String(phone).trim() : null,
        crmConversationId: crmConversationId ? String(crmConversationId) : null,
      });

      if (!session) {
        console.warn('[webhooks/crm/chat] Session not found for:', { sessionId, phone, crmConversationId });
        return res.status(404).json({ error: 'Chat session not found' });
      }

      const saved = await storage.addChatMessage({
        sessionId: session.id,
        sender: sender === 'visitor' ? 'visitor' : 'manager',
        managerName: managerName ? String(managerName) : null,
        text: String(text),
        attachments: Array.isArray(attachments) ? attachments : [],
        crmMessageId: crmMessageId ? String(crmMessageId) : null,
      });

      const delivered = sseHub.pushMessage(session.session_token, formatClientMsg(saved));
      console.log(
        '[webhooks/crm/chat] Delivered message',
        saved.id,
        'to session',
        session.session_token,
        'SSE clients:',
        delivered
      );
      return res.json({ ok: true, id: saved.id });
    } catch (err) {
      console.error('[webhooks/crm/chat] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.post('/rebuild', verifyMiddleware, (req, res) => {
    const reason = (req.body && req.body.reason) || 'crm_update';
    const cmd = settings.getString('REBUILD_CMD');
    const debounceMs = Math.max(1, settings.getNumber('REBUILD_DEBOUNCE_SEC')) * 1000;

    if (rebuildTimer) {
      clearTimeout(rebuildTimer);
    }

    rebuildTimer = setTimeout(() => {
      rebuildTimer = null;
      if (!cmd) {
        console.log('[webhooks/crm/rebuild] Rebuild requested (' + reason + '), REBUILD_CMD not set.');
        return;
      }
      console.log('[webhooks/crm/rebuild] Running REBUILD_CMD for reason:', reason);
      exec(cmd, (err, stdout, stderr) => {
        if (err) {
          console.error('[webhooks/crm/rebuild] Failed:', err.message, stderr);
          return;
        }
        console.log('[webhooks/crm/rebuild] Completed:', stdout);
      });
    }, debounceMs);

    return res.json({ ok: true, scheduled: true, reason });
  });

  return router;
}

module.exports = { createWebhooksRouter };
