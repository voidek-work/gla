const memoryBookings = [];
const memorySessions = new Map(); // sessionToken -> session object
const memoryMessages = new Map(); // sessionId -> array of message objects
let nextSessionId = 1;
let nextMsgId = 1;

function createStorage(pool) {
  const allowMemoryFallback =
    process.env.CRM_MOCK === 'true' || process.env.ALLOW_MEMORY_STORAGE === 'true';
  const useMemoryDirectly = allowMemoryFallback && process.env.USE_PG_IN_MOCK !== 'true';

  if (useMemoryDirectly) {
    console.log('[storage] Using in-memory store (CRM_MOCK or ALLOW_MEMORY_STORAGE enabled)');
  }

  async function tryPg(fn, fallbackFn) {
    if (useMemoryDirectly) {
      return fallbackFn();
    }
    try {
      return await fn();
    } catch (err) {
      if (!allowMemoryFallback) {
        throw err;
      }
      console.warn('[storage] PG unavailable in CRM_MOCK mode, using in-memory fallback:', err.message);
      return fallbackFn();
    }
  }

  return {
    async saveBooking({ externalId, lang, payload, syncStatus, crmBookingId = null }) {
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'INSERT INTO bookings (external_id, crm_booking_id, lang, payload_json, sync_status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [externalId, crmBookingId, lang, JSON.stringify(payload), syncStatus]
          );
          return rows[0];
        },
        () => {
          const record = {
            id: memoryBookings.length + 1,
            external_id: externalId,
            crm_booking_id: crmBookingId,
            lang,
            payload_json: payload,
            sync_status: syncStatus,
            created_at: new Date().toISOString(),
          };
          memoryBookings.push(record);
          return record;
        }
      );
    },

    async updateBookingSync(externalId, { syncStatus, crmBookingId }) {
      return tryPg(
        async () => {
          await pool.query(
            'UPDATE bookings SET sync_status = $1, crm_booking_id = $2 WHERE external_id = $3',
            [syncStatus, crmBookingId, externalId]
          );
        },
        () => {
          const found = memoryBookings.find((b) => b.external_id === externalId);
          if (found) {
            found.sync_status = syncStatus;
            found.crm_booking_id = crmBookingId;
          }
        }
      );
    },

    async upsertChatSession({ sessionToken, phone = null, lang = 'ru', crmConversationId = null }) {
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'INSERT INTO chat_sessions (session_token, phone, lang, crm_conversation_id, last_active_at) ' +
              'VALUES ($1, $2, $3, $4, NOW()) ' +
              'ON CONFLICT (session_token) DO UPDATE SET ' +
              'phone = COALESCE(EXCLUDED.phone, chat_sessions.phone), ' +
              'lang = COALESCE(EXCLUDED.lang, chat_sessions.lang), ' +
              'crm_conversation_id = COALESCE(EXCLUDED.crm_conversation_id, chat_sessions.crm_conversation_id), ' +
              'last_active_at = NOW() ' +
              'RETURNING *',
            [sessionToken, phone, lang, crmConversationId]
          );
          return rows[0];
        },
        () => {
          let session = memorySessions.get(sessionToken);
          if (!session) {
            session = {
              id: nextSessionId++,
              session_token: sessionToken,
              phone: phone || null,
              crm_conversation_id: crmConversationId || null,
              lang: lang || 'ru',
              created_at: new Date().toISOString(),
              last_active_at: new Date().toISOString(),
            };
            memorySessions.set(sessionToken, session);
            memoryMessages.set(session.id, []);
          } else {
            if (phone) session.phone = phone;
            if (lang) session.lang = lang;
            if (crmConversationId) session.crm_conversation_id = crmConversationId;
            session.last_active_at = new Date().toISOString();
          }
          return session;
        }
      );
    },

    async findSessionByTokenOrPhone({ sessionToken, phone, crmConversationId }) {
      const normalizeDigits = (val) => String(val || '').replace(/\D/g, '');
      const targetDigits = normalizeDigits(phone);

      return tryPg(
        async () => {
          if (sessionToken) {
            const { rows } = await pool.query('SELECT * FROM chat_sessions WHERE session_token = $1 LIMIT 1', [
              sessionToken,
            ]);
            if (rows[0]) return rows[0];
          }
          if (crmConversationId) {
            const { rows } = await pool.query(
              'SELECT * FROM chat_sessions WHERE crm_conversation_id = $1 ORDER BY last_active_at DESC LIMIT 1',
              [crmConversationId]
            );
            if (rows[0]) return rows[0];
          }
          if (targetDigits) {
            const { rows } = await pool.query(
              "SELECT * FROM chat_sessions WHERE regexp_replace(COALESCE(phone, ''), '[^0-9]', '', 'g') = $1 ORDER BY last_active_at DESC LIMIT 1",
              [targetDigits]
            );
            if (rows[0]) return rows[0];
          }
          return null;
        },
        () => {
          if (sessionToken && memorySessions.has(sessionToken)) {
            return memorySessions.get(sessionToken);
          }
          if (crmConversationId) {
            const all = Array.from(memorySessions.values()).reverse();
            const byConv = all.find((s) => s.crm_conversation_id === crmConversationId);
            if (byConv) return byConv;
          }
          if (targetDigits) {
            const all = Array.from(memorySessions.values()).reverse();
            const byPhone = all.find((s) => normalizeDigits(s.phone) === targetDigits);
            if (byPhone) return byPhone;
          }
          return null;
        }
      );
    },

    async addChatMessage({ sessionId, sender, managerName = null, text, attachments = [], crmMessageId = null }) {
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'INSERT INTO chat_messages (session_id, sender, manager_name, text, attachments_json, crm_message_id) ' +
              'VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [sessionId, sender, managerName, text, JSON.stringify(attachments || []), crmMessageId]
          );
          await pool.query('UPDATE chat_sessions SET last_active_at = NOW() WHERE id = $1', [sessionId]);
          return rows[0];
        },
        () => {
          const list = memoryMessages.get(sessionId) || [];
          const msg = {
            id: nextMsgId++,
            session_id: sessionId,
            sender,
            manager_name: managerName,
            text,
            attachments_json: attachments || [],
            crm_message_id: crmMessageId,
            created_at: new Date().toISOString(),
          };
          list.push(msg);
          memoryMessages.set(sessionId, list);
          for (const s of memorySessions.values()) {
            if (s.id === sessionId) {
              s.last_active_at = msg.created_at;
              break;
            }
          }
          return msg;
        }
      );
    },

    async getChatMessages(sessionToken) {
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'SELECT m.* FROM chat_messages m ' +
              'JOIN chat_sessions s ON s.id = m.session_id ' +
              'WHERE s.session_token = $1 ORDER BY m.id ASC',
            [sessionToken]
          );
          return rows;
        },
        () => {
          const session = memorySessions.get(sessionToken);
          if (!session) return [];
          return memoryMessages.get(session.id) || [];
        }
      );
    },

    async listBookings(limit = 100) {
      const safeLimit = Math.min(200, Math.max(1, Number(limit) || 100));
      return tryPg(
        async () => {
          const { rows } = await pool.query('SELECT * FROM bookings ORDER BY id DESC LIMIT $1', [safeLimit]);
          return rows.map((r) => ({
            ...r,
            payload_json: typeof r.payload_json === 'string' ? JSON.parse(r.payload_json) : r.payload_json,
          }));
        },
        () => [...memoryBookings].reverse().slice(0, safeLimit)
      );
    },

    async updateBookingStatus(id, status) {
      const numId = Number(id);
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'UPDATE bookings SET sync_status = $1 WHERE id = $2 RETURNING *',
            [status, numId]
          );
          return rows[0] || null;
        },
        () => {
          const found = memoryBookings.find((b) => b.id === numId);
          if (!found) return null;
          found.sync_status = status;
          return found;
        }
      );
    },

    async listChatSessions(limit = 100) {
      const safeLimit = Math.min(200, Math.max(1, Number(limit) || 100));
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'SELECT s.*, ' +
              '(SELECT COUNT(*)::int FROM chat_messages m WHERE m.session_id = s.id) AS message_count, ' +
              '(SELECT text FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message_text ' +
              'FROM chat_sessions s ORDER BY s.last_active_at DESC, s.id DESC LIMIT $1',
            [safeLimit]
          );
          return rows;
        },
        () =>
          Array.from(memorySessions.values())
            .map((s) => {
              const msgs = memoryMessages.get(s.id) || [];
              const last = msgs[msgs.length - 1] || null;
              return {
                ...s,
                message_count: msgs.length,
                last_message_text: last ? last.text : null,
              };
            })
            .sort((a, b) => String(b.last_active_at).localeCompare(String(a.last_active_at)))
            .slice(0, safeLimit)
      );
    },

    async getChatSessionById(id) {
      const numId = Number(id);
      return tryPg(
        async () => {
          const { rows } = await pool.query('SELECT * FROM chat_sessions WHERE id = $1 LIMIT 1', [numId]);
          return rows[0] || null;
        },
        () => {
          for (const s of memorySessions.values()) {
            if (s.id === numId) return s;
          }
          return null;
        }
      );
    },

    async getChatMessagesBySessionId(sessionId) {
      const numId = Number(sessionId);
      return tryPg(
        async () => {
          const { rows } = await pool.query(
            'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY id ASC',
            [numId]
          );
          return rows;
        },
        () => memoryMessages.get(numId) || []
      );
    },
  };
}

module.exports = { createStorage };
