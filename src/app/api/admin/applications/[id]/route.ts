import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminAuthenticated } from '@/lib/auth';
import { updateApplicationStatusAdmin } from '@/lib/db';

const patchSchema = z.object({
  status: z.enum(['pending', 'approved', 'waitlisted', 'rejected']),
  adminNote: z.string().trim().max(500).optional(),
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
    return NextResponse.json({ error: 'Invalid status update.' }, { status: 400 });
  }

  const ok = await updateApplicationStatusAdmin(id, parsed.data.status, parsed.data.adminNote);
  if (!ok) {
    return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
