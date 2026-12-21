import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const memoryBuckets = new Map<string, number[]>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() ?? 'unknown';
}

function hashKey(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

async function checkUpstashLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, windowSeconds, 'NX'],
      ]),
      cache: 'no-store',
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data[0]?.result ?? 0);
    return {
      allowed: count <= limit,
      retryAfterSeconds: count <= limit ? 0 : windowSeconds,
    };
  } catch {
    return null;
  }
}

/**
 * Per-IP and per-person sliding window rate limiter.
 * Uses Upstash Redis in production when configured; falls back cleanly to
 * an in-memory map during local development or single-instance deployments.
 */
export async function checkRateLimit(params: {
  namespace: string;
  ip: string;
  identifier?: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const { namespace, ip, identifier, limit, windowSeconds } = params;
  const keys = [`rl:${namespace}:ip:${hashKey(ip)}`];
  if (identifier) {
    keys.push(`rl:${namespace}:id:${hashKey(identifier.toLowerCase())}`);
  }

  for (const key of keys) {
    const upstash = await checkUpstashLimit(key, limit, windowSeconds);
    if (upstash) {
      if (!upstash.allowed) return upstash;
      continue;
    }

    const now = Date.now();
    const cutoff = now - windowSeconds * 1000;
    const timestamps = (memoryBuckets.get(key) ?? []).filter((ts) => ts > cutoff);

    if (timestamps.length >= limit) {
      const oldest = timestamps[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowSeconds * 1000 - now) / 1000));
      memoryBuckets.set(key, timestamps);
      return { allowed: false, retryAfterSeconds };
    }

    timestamps.push(now);
    memoryBuckets.set(key, timestamps);
  }

  // Opportunistic cleanup so memory doesn't grow unbounded
  if (memoryBuckets.size > 1500) {
    const now = Date.now();
    for (const [k, list] of memoryBuckets.entries()) {
      const fresh = list.filter((ts) => now - ts < 1000 * 60 * 60);
      if (fresh.length === 0) memoryBuckets.delete(k);
      else memoryBuckets.set(k, fresh);
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
