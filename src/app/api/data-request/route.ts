import { NextRequest, NextResponse } from 'next/server';
import { createDataRequest } from '@/lib/db';
import { notifyDataRequest } from '@/lib/notify';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { dataRequestSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = dataRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check your request details.' },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const rl = await checkRateLimit({
    namespace: 'data_request',
    ip,
    limit: 5,
    windowSeconds: 1800,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  const record = await createDataRequest({
    requestType: parsed.data.requestType,
    igHandle: parsed.data.igHandle || null,
    email: parsed.data.email || null,
    whatsapp: parsed.data.whatsapp || null,
    details: parsed.data.details,
  });

  void notifyDataRequest(record);

  return NextResponse.json(
    {
      ok: true,
      requestId: record.id,
      message: 'Your privacy request has been logged. Our team will process it within 7 days.',
    },
    { status: 201 }
  );
}
