import type { Metadata } from 'next';
import { isAdminAuthenticated, isAdminConfigured } from '@/lib/auth';
import { AdminDashboard } from '@/components/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [authed, configured] = await Promise.all([
    isAdminAuthenticated(),
    Promise.resolve(isAdminConfigured()),
  ]);

  return <AdminDashboard initialAuthed={authed} adminConfigured={configured} />;
}
