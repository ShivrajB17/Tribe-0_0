import { getPublicEvents } from '@/lib/db';
import { TribeHome } from '@/components/TribeHome';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ apply?: string }>;
}) {
  const [events, params] = await Promise.all([getPublicEvents(), searchParams]);
  return <TribeHome initialEvents={events} openApplyInitially={params.apply === '1'} />;
}
