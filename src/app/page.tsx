import { SEED_EVENTS, type PublicTribeEvent } from '@/data/tribeData';
import { getPublicEvents } from '@/lib/db';
import { TribeHome } from '@/components/TribeHome';

export const dynamic = 'force-dynamic';

function fallbackPublicEvents(): PublicTribeEvent[] {
  return [...SEED_EVENTS]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ exactAddress, ...rest }) => ({
      ...rest,
      confirmedCount: 0,
      waitlistCount: 0,
      hasExactAddress: Boolean(exactAddress && exactAddress.trim().length > 0),
    }));
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ apply?: string }>;
}) {
  const [events, params] = await Promise.all([
    getPublicEvents().catch(() => fallbackPublicEvents()),
    searchParams,
  ]);
  return <TribeHome initialEvents={events} openApplyInitially={params.apply === '1'} />;
}
