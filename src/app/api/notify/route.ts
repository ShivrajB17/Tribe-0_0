import { NextRequest, NextResponse } from 'next/server';
import { createEpisodeNotification } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { episodeNotifyServerSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = episodeNotifyServerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check your details.' },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const rl = await checkRateLimit({
    namespace: 'notify',
    ip,
    identifier: parsed.data.igHandle,
    limit: 6,
    windowSeconds: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please wait a bit.' }, { status: 429 });
  }

  const res = await createEpisodeNotification({
    episodeId: parsed.data.episodeId,
    igHandle: parsed.data.igHandle,
    email: parsed.data.email || null,
    whatsapp: parsed.data.whatsapp || null,
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: res.message },
      { status: res.code === 'DUPLICATE' ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
