export function resolveApiBase(): string {
  if (typeof window === 'undefined') return '';
  try {
    if (window.location.port === '4321' || window.location.port === '1234') {
      return 'http://localhost:3000';
    }
  } catch (_) {
    // ignore
  }
  return '';
}
