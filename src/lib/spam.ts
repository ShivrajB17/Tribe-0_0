export interface SpamCheckInput {
  website?: string;
  formStartedAt?: number;
  turnstileToken?: string;
  ip: string;
}

export interface SpamCheckResult {
  ok: boolean;
  isBotTrap?: boolean;
  reason?: string;
}

const MIN_FILL_MS = 1200;

/**
 * Multi-layer spam guard:
 * 1. Hidden honeypot field (`website`) catches naive bots silently.
 * 2. Minimum form fill duration catches instant scripted POSTs.
 * 3. Optional Cloudflare Turnstile verification when `TURNSTILE_SECRET_KEY` is configured.
 */
export async function verifyNotSpam(input: SpamCheckInput): Promise<SpamCheckResult> {
  if (input.website && input.website.trim().length > 0) {
    return { ok: false, isBotTrap: true, reason: 'Honeypot triggered.' };
  }

  if (typeof input.formStartedAt === 'number' && Number.isFinite(input.formStartedAt)) {
    const elapsed = Date.now() - input.formStartedAt;
    if (elapsed >= 0 && elapsed < MIN_FILL_MS) {
      return { ok: false, reason: 'That was a bit too fast — please review and submit again.' };
    }
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) {
    if (!input.turnstileToken) {
      return { ok: false, reason: 'Please complete the spam check.' };
    }

    try {
      const body = new URLSearchParams({
        secret,
        response: input.turnstileToken,
        remoteip: input.ip,
      });
      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body,
        cache: 'no-store',
      });
      const data = (await res.json()) as { success?: boolean };
      if (!data.success) {
        return { ok: false, reason: 'Spam verification failed. Please try again.' };
      }
    } catch {
      return { ok: false, reason: 'Could not verify spam protection right now.' };
    }
  }

  return { ok: true };
}
