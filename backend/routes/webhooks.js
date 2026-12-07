const express = require('express');
const { exec } = require('child_process');
const crmAdapter = require('../services/crmAdapter');
const sseHub = require('../services/sseHub');
const { formatClientMsg } = require('./chat');

function createWebhooksRouter(storage) {
  const router = express.Router();
  let rebuildTimer = null;

  const verifyMiddleware = (req, res, next) => {
    const sig = req.get('X-CRM-Signature') || '';
    if (!crmAdapter.verifyWebhookSignature(req.rawBody, sig)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }
    return next();
  };

  router.post('/chat', verifyMiddleware, async (req, res) => {
    const { sessionId, phone, sender = 'manager', managerName, text, attachments = [], crmMessageId } = req.body || {};
    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    try {
      const session = await storage.findSessionByTokenOrPhone({
        sessionToken: sessionId ? String(sessionId) : null,
        phone: phone ? String(phone).trim() : null,
      });

      if (!session) {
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

      sseHub.pushMessage(session.session_token, formatClientMsg(saved));
      return res.json({ ok: true, id: saved.id });
    } catch (err) {
      console.error('[webhooks/crm/chat] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.post('/rebuild', verifyMiddleware, (req, res) => {
    const reason = (req.body && req.body.reason) || 'crm_update';
    const cmd = process.env.REBUILD_CMD || '';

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
    }, 60000);

    return res.json({ ok: true, scheduled: true, reason });
  });

  return router;
}

module.exports = { createWebhooksRouter };
