import { useEffect, useRef, useState } from 'preact/hooks';
import { resolveApiBase } from '../../lib/api-base';
import { trackEvent } from '../../lib/analytics';
import type { Lang } from '../../lib/types';

interface ChatMessage {
  id: string;
  sender: 'visitor' | 'manager';
  managerName?: string;
  text: string;
  attachments?: Array<{ type: string; url: string }>;
  createdAt: string;
}

interface Props {
  lang: Lang;
  whatsappNumber: string;
  workingHours: {
    timezone: string;
    days: number[];
    open: string;
    close: string;
  };
  copy: {
    launcherLabel: string;
    teaser: string;
    online: string;
    offline: string;
    openInWa: string;
    welcome: string;
    presets: ReadonlyArray<{ label: string; text: string }>;
    phonePrompt: string;
    phoneSave: string;
    phoneEdit: string;
    phoneInvalid: string;
    inputPlaceholder: string;
    attachLabel: string;
    sendLabel: string;
    youLabel: string;
    managerDefault: string;
  };
}

function isWorkingTimeNow(workingHours: Props['workingHours']): boolean {
  try {
    const now = new Date();
    const tbilisiStr = now.toLocaleString('en-US', { timeZone: workingHours.timezone || 'Asia/Tbilisi' });
    const tbilisiDate = new Date(tbilisiStr);
    const day = tbilisiDate.getDay() === 0 ? 7 : tbilisiDate.getDay();
    if (!workingHours.days.includes(day)) return false;

    const mins = tbilisiDate.getHours() * 60 + tbilisiDate.getMinutes();
    const [oh, om] = workingHours.open.split(':').map(Number);
    const [ch, cm] = workingHours.close.split(':').map(Number);
    return mins >= oh * 60 + om && mins < ch * 60 + cm;
  } catch (_) {
    return true;
  }
}

function getOrCreateSessionToken(): string {
  const key = 'gla_chat_session_token';
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const token = 'sess_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(key, token);
    return token;
  } catch (_) {
    return 'sess_' + Date.now().toString(36);
  }
}

export default function WhatsAppChatWidget({ lang, whatsappNumber, workingHours, copy }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneSaved, setPhoneSaved] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [pendingImageUrl, setPendingImageUrl] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [typing, setTyping] = useState<{ name: string | null } | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sessionTokenRef = useRef<string>('');
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const isOnline = isWorkingTimeNow(workingHours);

  useEffect(() => {
    sessionTokenRef.current = getOrCreateSessionToken();
    try {
      const savedPhone = localStorage.getItem('gla_chat_phone') || '';
      const savedDigits = savedPhone.replace(/\D/g, '');
      if (savedPhone && savedDigits.length >= 8 && savedDigits.length <= 15) {
        setPhone(savedPhone);
        setPhoneSaved(true);
      } else {
        setPhone(savedPhone || '+995 ');
      }
    } catch (_) {
      setPhone('+995 ');
    }

    const teaserTimer = setTimeout(() => {
      try {
        if (!sessionStorage.getItem('gla_teaser_shown')) {
          setShowTeaser(true);
          sessionStorage.setItem('gla_teaser_shown', '1');
        }
      } catch (_) {}
    }, 18000);

    const openWithDetail = (detail: { prefillText?: string }) => {
      delete (window as any).__glaPendingChat;
      if (detail?.prefillText) {
        setInputText(detail.prefillText);
      }
      setShowTeaser(false);
      setIsOpen(true);
    };

    const openHandler = (ev: Event) => {
      const custom = ev as CustomEvent<{ prefillText?: string }>;
      openWithDetail(custom.detail || {});
    };

    window.addEventListener('gla:open-chat', openHandler);
    const pendingChat = (window as any).__glaPendingChat;
    if (pendingChat) {
      openWithDetail(pendingChat);
    }
    return () => {
      clearTimeout(teaserTimer);
      window.removeEventListener('gla:open-chat', openHandler);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const token = sessionTokenRef.current;
    const apiBase = resolveApiBase();

    fetch(apiBase + '/api/chat/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionToken: token,
        lang,
        phone: phoneSaved ? phone.trim() : undefined,
      }),
    }).catch(() => {});

    fetch(apiBase + '/api/chat/history?sessionToken=' + encodeURIComponent(token))
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((data) => {
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    const es = new EventSource(apiBase + '/api/chat/stream?sessionToken=' + encodeURIComponent(token));
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data && data.type === 'typing') {
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
          if (data.isTyping === false) {
            setTyping(null);
            return;
          }
          setTyping({ name: data.managerName || null });
          const ttlMs = Math.max(3, Math.min(60, Number(data.ttlSec) || 8)) * 1000;
          typingTimerRef.current = setTimeout(() => setTyping(null), ttlMs);
          return;
        }
        const msg = data as ChatMessage;
        if (msg && msg.id && msg.text) {
          if (msg.sender === 'manager') {
            if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
            setTyping(null);
          }
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
        }
      } catch (_) {}
    };
    eventSourceRef.current = es;

    return () => {
      es.close();
      eventSourceRef.current = null;
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      setTyping(null);
    };
  }, [isOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, typing]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || !isOpen) return;
    el.style.height = 'auto';
    const nextH = el.scrollHeight + 2;
    el.style.height = Math.min(nextH, 130) + 'px';
    el.style.overflowY = nextH > 130 ? 'auto' : 'hidden';
  }, [inputText, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const el = textareaRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    });
  }, [isOpen]);

  const handleSavePhone = async () => {
    const clean = phone.trim();
    const digits = clean.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);
    setPhoneSaved(true);
    try {
      localStorage.setItem('gla_chat_phone', clean);
    } catch (_) {}
    await fetch(resolveApiBase() + '/api/chat/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionToken: sessionTokenRef.current,
        lang,
        phone: clean,
      }),
    }).catch(() => {});
  };

  const handleFileUpload = async (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(resolveApiBase() + '/api/chat/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setPendingImageUrl(data.url);
      }
    } catch (_) {
      // ignore upload error
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const handleSend = async (e?: Event) => {
    if (e) e.preventDefault();
    const text = inputText.trim();
    if (!text && !pendingImageUrl) return;

    const attachments = pendingImageUrl ? [{ type: 'image', url: pendingImageUrl }] : [];
    const localId = 'msg_' + Date.now();
    const optimistic: ChatMessage = {
      id: localId,
      sender: 'visitor',
      text: text || '📷',
      attachments,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimistic]);
    setInputText('');
    setPendingImageUrl('');
    setSending(true);

    try {
      const res = await fetch(resolveApiBase() + '/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionToken: sessionTokenRef.current,
          messageId: localId,
          phone:
            phone.replace(/\D/g, '').length >= 8 && phone.replace(/\D/g, '').length <= 15
              ? phone.trim()
              : undefined,
          lang,
          pageUrl: window.location.href,
          text: optimistic.text,
          attachments,
        }),
      });
      if (res.ok) {
        trackEvent('chat_message_sent', { hasAttachment: attachments.length > 0 });
      }
    } catch (_) {
      // keep optimistic message in UI
    } finally {
      setSending(false);
    }
  };

  const waHref =
    'https://wa.me/' +
    whatsappNumber +
    (inputText.trim() ? '?text=' + encodeURIComponent(inputText.trim()) : '');

  if (!isOpen) {
    return (
      <div class="chat-launcher-wrap">
        {showTeaser && (
          <div class="chat-teaser">
            <span
              style="cursor: pointer;"
              onClick={() => {
                setShowTeaser(false);
                setIsOpen(true);
              }}
            >
              {copy.teaser}
            </span>
            <button
              type="button"
              onClick={() => setShowTeaser(false)}
              style="border: none; background: transparent; cursor: pointer; font-weight: 700; color: #777;"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}
        <button
          type="button"
          class="chat-launcher-btn"
          onClick={() => {
            setShowTeaser(false);
            setIsOpen(true);
            trackEvent('chat_open', { source: 'floating-launcher' });
          }}
        >
          <span class="slot-dot" />
          <span>{copy.launcherLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <div class="chat-window" role="dialog" aria-label={copy.launcherLabel}>
      <div class="chat-window-header">
        <div>
          <div style="font-weight: 800; font-size: 0.95rem;">Georgia Like Auto · WhatsApp</div>
          <div style="font-size: 0.75rem; color: #a8b0bf;">{isOnline ? copy.online : copy.offline}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            style="font-size: 0.74rem; font-weight: 700; padding: 5px 9px; border-radius: 999px; background: var(--wa-green); color: #0b2415; white-space: nowrap;"
          >
            {copy.openInWa}
          </a>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            style="background: rgba(255,255,255,0.12); color: #fff; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer;"
          >
            ✕
          </button>
        </div>
      </div>

      {!phoneSaved ? (
        <div style="padding: 10px 12px; background: #fff8e6; border-bottom: 1px solid #f2e1b3; font-size: 0.78rem;">
          <div style="font-weight: 600; margin-bottom: 6px;">{copy.phonePrompt}</div>
          <div style="display: flex; gap: 6px;">
            <input
              ref={phoneInputRef}
              type="tel"
              class="field-input"
              maxLength={18}
              style="padding: 6px 8px; font-size: 0.84rem;"
              value={phone}
              onInput={(e) => {
                setPhone((e.target as HTMLInputElement).value);
                if (phoneError) setPhoneError(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSavePhone();
                }
              }}
              placeholder="+995 591 000 000"
            />
            <button type="button" class="btn btn-primary btn-sm" style="padding: 6px 12px;" onClick={handleSavePhone}>
              {copy.phoneSave}
            </button>
          </div>
          {phoneError && (
            <div style="color: #b91c1c; font-size: 0.74rem; margin-top: 5px;">{copy.phoneInvalid}</div>
          )}
        </div>
      ) : (
        <div style="padding: 7px 12px; background: #f8fafc; border-bottom: 1px solid #e4e7ec; font-size: 0.78rem; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="color: #374151;">
            WhatsApp: <strong style="color: #111827;">{phone}</strong>
          </span>
          <button
            type="button"
            data-edit-chat-phone
            onClick={() => {
              setPhoneSaved(false);
              setPhoneError(false);
              requestAnimationFrame(() => phoneInputRef.current?.focus());
            }}
            style="border: none; background: transparent; color: var(--accent); font-size: 0.76rem; font-weight: 700; cursor: pointer; padding: 2px 4px; text-decoration: underline;"
          >
            {copy.phoneEdit}
          </button>
        </div>
      )}

      <div class="chat-messages-area">
        <div class="chat-msg manager">{copy.welcome}</div>

        {messages.length === 0 && (
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            {copy.presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setInputText(p.text)}
                style="padding: 6px 10px; border-radius: 999px; border: 1px solid #d1d5db; background: #fff; font-size: 0.78rem; font-weight: 600; cursor: pointer;"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} class={'chat-msg ' + m.sender}>
            <div style="font-size: 0.7rem; font-weight: 700; opacity: 0.65; margin-bottom: 3px;">
              {m.sender === 'visitor' ? copy.youLabel : m.managerName || copy.managerDefault}
            </div>
            <div>{m.text}</div>
            {m.attachments?.map((att, idx) => (
              <img
                key={idx}
                src={resolveApiBase() + att.url}
                alt="attachment"
                style="margin-top: 6px; border-radius: 8px; max-height: 150px;"
              />
            ))}
          </div>
        ))}
        {typing && (
          <div class="chat-msg manager chat-typing" data-chat-typing aria-live="polite">
            <div style="font-size: 0.7rem; font-weight: 700; opacity: 0.65; margin-bottom: 3px;">
              {typing.name || copy.managerDefault}
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span>{lang === 'ka' ? 'წერს' : lang === 'en' ? 'is typing' : 'печатает'}</span>
              <span class="chat-typing-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        )}
        <div ref={listEndRef} />
      </div>

      {pendingImageUrl && (
        <div style="padding: 6px 12px; background: #f8fafc; border-top: 1px solid #e4e7ec; display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem;">
          <span>📷 Photo attached</span>
          <button
            type="button"
            onClick={() => setPendingImageUrl('')}
            style="border: none; background: transparent; cursor: pointer; font-weight: 700;"
          >
            ✕
          </button>
        </div>
      )}

      <form
        onSubmit={handleSend}
        style="padding: 10px; background: #fff; border-top: 1px solid #e4e7ec; display: flex; align-items: flex-end; gap: 8px;"
      >
        <label
          title={copy.attachLabel}
          style="cursor: pointer; padding: 9px 10px; border-radius: 8px; background: #f4f5f7; font-size: 1rem; flex-shrink: 0; line-height: 1;"
        >
          {uploading ? '⏳' : '📎'}
          <input type="file" accept="image/*" style="display: none;" onChange={handleFileUpload} />
        </label>
        <textarea
          ref={textareaRef}
          rows={1}
          class="field-input chat-textarea"
          value={inputText}
          onInput={(e) => setInputText((e.target as HTMLTextAreaElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={copy.inputPlaceholder}
        />
        <button
          type="submit"
          class="btn btn-primary btn-sm"
          style="padding: 9px 14px; flex-shrink: 0;"
          disabled={sending}
          aria-label={copy.sendLabel}
        >
          ➤
        </button>
      </form>
    </div>
  );
}
