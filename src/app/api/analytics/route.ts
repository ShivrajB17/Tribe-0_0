import { NextRequest, NextResponse } from 'next/server';
import { recordAnalyticsEvent } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { analyticsEventSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    namespace: 'analytics',
    ip,
    limit: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await recordAnalyticsEvent({
    sessionId: parsed.data.sessionId,
    eventName: parsed.data.eventName,
    step: parsed.data.step,
    metadata: parsed.data.metadata,
  });

  return NextResponse.json({ ok: true });
}
