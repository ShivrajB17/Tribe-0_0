import { NextRequest, NextResponse } from 'next/server';
import { createApplication } from '@/lib/db';
import { notifyNewApplication } from '@/lib/notify';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { verifyNotSpam } from '@/lib/spam';
import { applicationServerSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = applicationServerSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? 'Please check your application details.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Spam protection (honeypot, min fill time, optional Turnstile)
  const spam = await verifyNotSpam({
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
    ip,
  });
  if (!spam.ok) {
    // Return fake success for honeypot traps so bots don't retry
    if (spam.isBotTrap) {
      return NextResponse.json({ ok: true, received: true }, { status: 201 });
    }
    return NextResponse.json({ error: spam.reason ?? 'Spam check failed.' }, { status: 400 });
  }

  // Per-IP and per-person rate limiting (5 attempts per 15 min)
  const rl = await checkRateLimit({
    namespace: 'apply',
    ip,
    identifier: data.igHandle,
    limit: 5,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes before trying again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  const result = await createApplication({
    name: data.name,
    age: data.age,
    neighborhood: data.neighborhood,
    igHandle: data.igHandle,
    email: data.email || null,
    whatsapp: data.whatsapp || null,
    fridayVibe: data.fridayVibe,
    referredBy: data.referredBy || null,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.message, code: result.code },
      { status: result.code === 'DUPLICATE' ? 409 : 500 }
    );
  }

  // Send confirmation + team alert (never fails the submission if email keys aren't set yet)
  void notifyNewApplication({
    name: result.record.name,
    age: result.record.age,
    neighborhood: result.record.neighborhood,
    igHandle: result.record.igHandle,
    email: result.record.email,
    whatsapp: result.record.whatsapp,
    fridayVibe: result.record.fridayVibe,
    passId: result.record.passId,
  });

  return NextResponse.json(
    {
      ok: true,
      pass: {
        passId: result.record.passId,
        name: result.record.name,
        igHandle: result.record.igHandle,
        neighborhood: result.record.neighborhood,
        fridayVibe: result.record.fridayVibe,
        createdAt: result.record.createdAt,
      },
    },
    { status: 201 }
  );
}
