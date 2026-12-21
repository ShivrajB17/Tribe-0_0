import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  getAllServerEvents,
  getAnalyticsSummaryAdmin,
  isSupabaseServerConfigured,
  listApplicationsAdmin,
  listDataRequestsAdmin,
  listRsvpsAdmin,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const [applications, rsvps, events, analytics, dataRequests] = await Promise.all([
    listApplicationsAdmin(),
    listRsvpsAdmin(),
    getAllServerEvents(),
    getAnalyticsSummaryAdmin(),
    listDataRequestsAdmin(),
  ]);

  return NextResponse.json({
    storage: isSupabaseServerConfigured() ? 'supabase' : 'local-file',
    applications,
    rsvps,
    events,
    analytics,
    dataRequests,
  });
}
