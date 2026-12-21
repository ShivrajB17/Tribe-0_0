import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { listApplicationsAdmin, listRsvpsAdmin } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Neutralizes CSV formula injection (=, +, -, @, tab, CR) and quotes safely. */
function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get('type') === 'rsvps' ? 'rsvps' : 'applications';

  if (type === 'rsvps') {
    const rows = await listRsvpsAdmin();
    const header = ['id', 'event_id', 'instagram', 'email', 'whatsapp', 'status', 'created_at'];
    const lines = [
      header.map(csvCell).join(','),
      ...rows.map((r) =>
        [r.id, r.eventId, r.memberHandle, r.email, r.whatsapp, r.status, r.createdAt]
          .map(csvCell)
          .join(',')
      ),
    ];
    return new NextResponse(lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="tribe-rsvps.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  const rows = await listApplicationsAdmin();
  const header = [
    'pass_id',
    'name',
    'age',
    'neighborhood',
    'instagram',
    'email',
    'whatsapp',
    'friday_vibe',
    'referred_by',
    'status',
    'consent_at',
    'created_at',
  ];
  const lines = [
    header.map(csvCell).join(','),
    ...rows.map((a) =>
      [
        a.passId,
        a.name,
        a.age,
        a.neighborhood,
        a.igHandle,
        a.email,
        a.whatsapp,
        a.fridayVibe.join('; '),
        a.referredBy,
        a.status,
        a.consentAt,
        a.createdAt,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tribe-applications.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
