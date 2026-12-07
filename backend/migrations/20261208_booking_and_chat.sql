-- Migration for booking leads and hybrid WhatsApp chat sessions/messages

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    external_id VARCHAR(64) UNIQUE NOT NULL,
    crm_booking_id VARCHAR(64),
    lang VARCHAR(5) NOT NULL DEFAULT 'ru',
    payload_json JSONB NOT NULL,
    sync_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_sessions (
    id SERIAL PRIMARY KEY,
    session_token VARCHAR(128) UNIQUE NOT NULL,
    phone VARCHAR(32),
    crm_conversation_id VARCHAR(128),
    lang VARCHAR(5) NOT NULL DEFAULT 'ru',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_phone ON chat_sessions (phone);

CREATE TABLE IF NOT EXISTS chat_messages (
    id SERIAL PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    sender VARCHAR(16) NOT NULL,
    manager_name VARCHAR(128),
    text TEXT NOT NULL,
    attachments_json JSONB DEFAULT '[]'::jsonb,
    crm_message_id VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages (session_id, id);
