const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crmAdapter = require('../services/crmAdapter');
const sseHub = require('../services/sseHub');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'chat');
fs.mkdirSync(uploadDir, { recursive: true });

const storageEngine = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
    cb(null, 'chat-' + Date.now() + '-' + Math.floor(Math.random() * 1000) + ext);
  },
});

const upload = multer({
  storage: storageEngine,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  },
});

function formatClientMsg(row) {
  let attachments = [];
  if (Array.isArray(row.attachments_json)) {
    attachments = row.attachments_json;
  } else if (typeof row.attachments_json === 'string') {
    try {
      attachments = JSON.parse(row.attachments_json);
    } catch (_) {}
  }

  return {
    id: String(row.id || row.crm_message_id || Date.now()),
    sender: row.sender,
    managerName: row.manager_name || undefined,
    text: row.text,
    attachments,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function createChatRouter(storage) {
  const router = express.Router();

  router.post('/session', async (req, res) => {
    const { sessionToken, phone, lang } = req.body || {};
    if (!sessionToken) {
      return res.status(400).json({ error: 'sessionToken is required' });
    }
    try {
      const session = await storage.upsertChatSession({
        sessionToken: String(sessionToken),
        phone: phone ? String(phone).trim() : null,
        lang: lang ? String(lang) : 'ru',
      });
      return res.json({ ok: true, session });
    } catch (err) {
      console.error('[chat/session] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.get('/history', async (req, res) => {
    const sessionToken = String(req.query.sessionToken || '');
    if (!sessionToken) {
      return res.status(400).json({ error: 'sessionToken is required' });
    }
    try {
      const rows = await storage.getChatMessages(sessionToken);
      return res.json({ messages: rows.map(formatClientMsg) });
    } catch (err) {
      console.error('[chat/history] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }
    return res.json({ url: '/uploads/chat/' + req.file.filename });
  });

  router.post('/messages', async (req, res) => {
    const { sessionToken, messageId, phone, lang = 'ru', pageUrl = '', text = '', attachments = [] } = req.body || {};
    if (!sessionToken || (!text && (!Array.isArray(attachments) || attachments.length === 0))) {
      return res.status(400).json({ error: 'sessionToken and text or attachment are required' });
    }

    try {
      const session = await storage.upsertChatSession({
        sessionToken: String(sessionToken),
        phone: phone ? String(phone).trim() : null,
        lang: String(lang),
      });

      const saved = await storage.addChatMessage({
        sessionId: session.id,
        sender: 'visitor',
        text: String(text),
        attachments: Array.isArray(attachments) ? attachments : [],
        crmMessageId: messageId ? String(messageId) : null,
      });

      let crmRes = null;
      try {
        crmRes = await crmAdapter.sendChatMessage({
          sessionId: String(sessionToken),
          messageId: String(messageId || saved.id),
          phone: session.phone || phone || null,
          lang: String(lang),
          pageUrl: String(pageUrl),
          text: String(text),
          attachments: Array.isArray(attachments) ? attachments : [],
          sendToWhatsapp: Boolean(session.phone || phone),
        });
        if (crmRes?.crmConversationId) {
          await storage.upsertChatSession({
            sessionToken: String(sessionToken),
            crmConversationId: crmRes.crmConversationId,
          });
        }
      } catch (crmErr) {
        console.warn('[chat/messages] CRM forward error:', crmErr.message);
      }

      if (crmAdapter.isMockMode()) {
        setTimeout(async () => {
          try {
            const replyText =
              lang === 'ka'
                ? 'მივიღეთ თქვენი შეტყობინება! ოსტატი ამოწმებს ინფორმაციას და მალე გიპასუხებთ (ასევე WhatsApp-ში).'
                : lang === 'en'
                  ? 'Got your message! Our advisor is checking details and will reply shortly (also synced to WhatsApp).'
                  : 'Приняли ваш запрос! Мастер-приёмщик уже смотрит детали и скоро ответит здесь и в WhatsApp.';
            const managerRow = await storage.addChatMessage({
              sessionId: session.id,
              sender: 'manager',
              managerName: 'Александр',
              text: replyText,
            });
            sseHub.pushMessage(String(sessionToken), formatClientMsg(managerRow));
          } catch (_) {}
        }, 1800);
      }

      return res.json({
        ok: true,
        message: formatClientMsg(saved),
        crm: crmRes,
      });
    } catch (err) {
      console.error('[chat/messages] error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  router.get('/stream', (req, res) => {
    const sessionToken = String(req.query.sessionToken || '');
    if (!sessionToken) {
      return res.status(400).end();
    }

    storage.upsertChatSession({ sessionToken }).catch(() => {});

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write(': connected\n\n');
    sseHub.addClient(sessionToken, res);
  });

  return router;
}

module.exports = { createChatRouter, formatClientMsg };
