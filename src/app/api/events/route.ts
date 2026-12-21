import { NextResponse } from 'next/server';
import { getPublicEvents } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = await getPublicEvents();
  return NextResponse.json({ events });
}
