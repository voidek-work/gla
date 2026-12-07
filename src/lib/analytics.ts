declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    ym?: (id: number, action: string, target: string, params?: Record<string, unknown>) => void;
    fbq?: (action: string, event: string, params?: Record<string, unknown>) => void;
  }
}

export type AnalyticsEventName =
  | 'booking_open'
  | 'booking_submitted'
  | 'chat_open'
  | 'chat_message_sent'
  | 'vin_parts_click'
  | 'calculator_to_booking'
  | 'phone_click'
  | 'route_click';

export function trackEvent(name: AnalyticsEventName, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
  } catch (_) {
    // ignore analytics errors
  }

  try {
    if (typeof window.ym === 'function') {
      window.ym(106242234, 'reachGoal', name, params);
    }
  } catch (_) {
    // ignore analytics errors
  }

  try {
    if (typeof window.fbq === 'function') {
      if (name === 'booking_submitted' || name === 'chat_message_sent') {
        window.fbq('track', 'Lead', { content_name: name, ...params });
      } else {
        window.fbq('trackCustom', name, params);
      }
    }
  } catch (_) {
    // ignore analytics errors
  }
}
