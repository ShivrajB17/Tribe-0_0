'use client';

type AnalyticsEventName =
  | 'page_visit'
  | 'application_start'
  | 'application_step'
  | 'application_submit'
  | 'application_duplicate'
  | 'pass_saved'
  | 'rsvp_confirmed'
  | 'rsvp_waitlisted';

function getSessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  const key = 'tribe_anon_sid';
  let existing = window.sessionStorage.getItem(key);
  if (!existing) {
    existing = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(key, existing);
  }
  return existing;
}

/**
 * First-party, cookie-free funnel tracking (no third-party trackers).
 * Never blocks UI or throws on network failures.
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  options?: { step?: 1 | 2 | 3; metadata?: Record<string, string | number | boolean> }
): void {
  if (typeof window === 'undefined') return;
  try {
    const body = JSON.stringify({
      sessionId: getSessionId(),
      eventName,
      step: options?.step,
      metadata: options?.metadata,
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics', blob);
      return;
    }
    void fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Ignore telemetry failures cleanly
  }
}
