import { NextRequest, NextResponse } from 'next/server';
import { lookupRsvpForGuest } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { rsvpCheckSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = rsvpCheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please enter your handle and contact info.' },
      { status: 400 }
    );
  }

  const rl = await checkRateLimit({
    namespace: 'rsvp_check',
    ip,
    identifier: parsed.data.memberHandle,
    limit: 10,
    windowSeconds: 600,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many lookups. Please wait a few minutes.' },
      { status: 429 }
    );
  }

  const lookup = await lookupRsvpForGuest({
    eventId: parsed.data.eventId,
    memberHandle: parsed.data.memberHandle,
    email: parsed.data.email || null,
    whatsapp: parsed.data.whatsapp || null,
  });

  if (!lookup.found) {
    return NextResponse.json(
      { error: 'No matching RSVP found for that handle and contact.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    status: lookup.status,
    eventTitle: lookup.eventTitle,
    exactAddress: lookup.status === 'confirmed' ? lookup.exactAddress : null,
  });
}
