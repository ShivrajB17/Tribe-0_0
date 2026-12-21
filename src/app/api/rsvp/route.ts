import { NextRequest, NextResponse } from 'next/server';
import { createEventRsvp } from '@/lib/db';
import { notifyNewRsvp } from '@/lib/notify';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { verifyNotSpam } from '@/lib/spam';
import { eventRsvpServerSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = eventRsvpServerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check your RSVP details.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const spam = await verifyNotSpam({
    website: data.website,
    formStartedAt: data.formStartedAt,
    turnstileToken: data.turnstileToken,
    ip,
  });
  if (!spam.ok) {
    if (spam.isBotTrap) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    return NextResponse.json({ error: spam.reason ?? 'Spam check failed.' }, { status: 400 });
  }

  const rl = await checkRateLimit({
    namespace: 'rsvp',
    ip,
    identifier: `${data.eventId}:${data.memberHandle}`,
    limit: 8,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many RSVP attempts. Please wait a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  const result = await createEventRsvp({
    eventId: data.eventId,
    memberHandle: data.memberHandle,
    email: data.email || null,
    whatsapp: data.whatsapp || null,
  });

  if (!result.ok) {
    const status =
      result.code === 'DUPLICATE'
        ? 409
        : result.code === 'NOT_FOUND'
          ? 404
          : result.code === 'CLOSED'
            ? 400
            : 500;
    return NextResponse.json({ error: result.message, code: result.code }, { status });
  }

  if (result.record.status === 'confirmed' || result.record.status === 'waitlisted') {
    void notifyNewRsvp({
      eventTitle: result.event.title,
      eventId: result.event.id,
      memberHandle: result.record.memberHandle,
      email: result.record.email,
      whatsapp: result.record.whatsapp,
      status: result.record.status,
      exactAddress: result.exactAddress,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      rsvp: {
        status: result.record.status,
        memberHandle: result.record.memberHandle,
        // Exact address is strictly null unless status === 'confirmed'
        exactAddress: result.exactAddress,
        entryAge: result.event.entryAge,
      },
    },
    { status: 201 }
  );
}
