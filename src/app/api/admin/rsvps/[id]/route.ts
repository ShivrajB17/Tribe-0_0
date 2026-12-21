import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { updateRsvpStatusAdmin } from '@/lib/db';

const patchSchema = z.object({
  status: z.enum(['confirmed', 'waitlisted', 'cancelled']),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid RSVP status.' }, { status: 400 });
  }

  const ok = await updateRsvpStatusAdmin(id, parsed.data.status);
  if (!ok) {
    return NextResponse.json({ error: 'RSVP not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
