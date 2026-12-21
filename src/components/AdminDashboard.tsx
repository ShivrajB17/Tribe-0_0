'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { Download, Loader2, LogOut, RefreshCw } from 'lucide-react';
import type { ServerTribeEvent } from '@/data/tribeData';
import type {
  AnalyticsSummary,
  ApplicationRecord,
  ApplicationStatus,
  DataRequestRecord,
  RsvpRecord,
  RsvpStatus,
} from '@/lib/db';

interface OverviewPayload {
  storage: 'supabase' | 'local-file';
  applications: ApplicationRecord[];
  rsvps: RsvpRecord[];
  events: ServerTribeEvent[];
  analytics: AnalyticsSummary;
  dataRequests: DataRequestRecord[];
}

interface AdminDashboardProps {
  initialAuthed: boolean;
  adminConfigured: boolean;
}

export function AdminDashboard({ initialAuthed, adminConfigured }: AdminDashboardProps) {
  const passwordId = useId();
  const [authed, setAuthed] = useState(initialAuthed);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<'applications' | 'rsvps' | 'analytics' | 'privacy'>(
    'applications'
  );
  const [appFilter, setAppFilter] = useState<'all' | ApplicationStatus>('all');
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoadingData(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (!res.ok) {
        setLoadError('Could not load dashboard data.');
        return;
      }
      const payload = (await res.json()) as OverviewPayload;
      setData(payload);
    } catch {
      setLoadError('Network error while loading data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      void loadOverview();
    }
  }, [authed, loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(json.error ?? 'Could not sign in.');
        return;
      }
      setPassword('');
      setAuthed(true);
    } catch {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthed(false);
    setData(null);
  };

  const handleUpdateApp = async (id: string, status: ApplicationStatus) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateRsvp = async (id: string, status: RsvpStatus) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/rsvps/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!authed) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#0A0A0A] px-5 py-16 text-[#F5F3EF]">
        <div className="w-full max-w-[420px] rounded-2xl border border-[#242424] bg-[#141414] p-7">
          <Link href="/" className="font-display text-2xl font-bold text-[#F5F3EF]">
            TRIBE
          </Link>
          <h1 className="font-display mt-4 text-2xl font-bold text-[#F5F3EF]">
            Team sign in
          </h1>
          <p className="mt-2 text-sm text-[#A1A09C]">
            Review membership applications, manage RSVPs, check funnel drop-off, and
            export CSV files.
          </p>

          {!adminConfigured && (
            <div className="mt-5 rounded-lg border border-[#F5C518]/40 bg-[#0A0A0A] p-4 text-xs leading-relaxed text-[#F5C518]">
              Admin password is not configured yet. Add <code className="font-semibold">ADMIN_PASSWORD</code>{' '}
              (and <code className="font-semibold">SESSION_SECRET</code> in production) to{' '}
              <code className="font-semibold">.env.local</code>, then restart the server.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor={passwordId} className="block text-sm text-[#D6D4CF]">
                Password
              </label>
              <input
                id={passwordId}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3.5 text-sm text-[#F5F3EF] focus:border-[#F5C518] focus:outline-none"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-sm text-[#F5C518]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading || !adminConfigured}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] disabled:opacity-60"
            >
              {loginLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const filteredApps = (data?.applications ?? []).filter((app) =>
    appFilter === 'all' ? true : app.status === appFilter
  );

  return (
    <div className="min-h-[100dvh] bg-[#0A0A0A] text-[#F5F3EF]">
      <header className="border-b border-[#242424] bg-[#141414]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-display text-xl font-bold text-[#F5F3EF]">
              TRIBE
            </Link>
            <span className="text-sm text-[#A1A09C]">
              Admin &middot;{' '}
              {data?.storage === 'supabase' ? 'Supabase DB' : 'Local server DB'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2A2A2A] px-4 text-xs font-medium text-[#F5F3EF] hover:border-[#F5C518]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2A2A2A] px-4 text-xs font-medium text-[#A1A09C] hover:text-[#F5F3EF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8">
        {/* Tabs & CSV Exports */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242424] pb-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['applications', 'Applications'],
                ['rsvps', 'RSVPs'],
                ['analytics', 'Analytics'],
                ['privacy', 'Data requests'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`min-h-[42px] rounded-full px-4 text-sm font-medium ${
                  tab === id
                    ? 'bg-[#F5C518] text-[#0A0A0A]'
                    : 'border border-[#242424] bg-[#141414] text-[#D6D4CF] hover:border-[#3D3D3D]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/export?type=applications"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-4 text-xs font-medium text-[#F5F3EF] hover:border-[#F5C518]"
            >
              <Download className="h-3.5 w-3.5" />
              Applications CSV
            </a>
            <a
              href="/api/admin/export?type=rsvps"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#2A2A2A] bg-[#141414] px-4 text-xs font-medium text-[#F5F3EF] hover:border-[#F5C518]"
            >
              <Download className="h-3.5 w-3.5" />
              RSVPs CSV
            </a>
          </div>
        </div>

        {loadingData && !data ? (
          <div className="flex items-center gap-2 py-16 text-sm text-[#A1A09C]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading records...
          </div>
        ) : loadError ? (
          <p className="py-12 text-sm text-[#F5C518]">{loadError}</p>
        ) : null}

        {data && tab === 'applications' && (
          <section className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'pending', 'approved', 'waitlisted', 'rejected'] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAppFilter(status)}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-medium capitalize ${
                      appFilter === status
                        ? 'border-[#F5F3EF] bg-[#F5F3EF] text-[#0A0A0A]'
                        : 'border-[#242424] text-[#A1A09C] hover:text-[#F5F3EF]'
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>

            {filteredApps.length === 0 ? (
              <div className="rounded-xl border border-[#242424] bg-[#141414] p-10 text-center text-sm text-[#A1A09C]">
                No applications match this filter yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#242424]">
                <table className="w-full min-w-[780px] border-collapse bg-[#141414] text-left text-sm">
                  <thead className="border-b border-[#242424] bg-[#0E0E0E] text-xs text-[#A1A09C]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Applicant</th>
                      <th className="px-4 py-3 font-medium">Contact</th>
                      <th className="px-4 py-3 font-medium">Details</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#242424]">
                    {filteredApps.map((app) => (
                      <tr key={app.id}>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#F5F3EF]">{app.name}</p>
                          <p className="text-xs text-[#F5C518]">@{app.igHandle}</p>
                          <p className="text-xs text-[#A1A09C] tabular-nums">{app.passId}</p>
                        </td>
                        <td className="px-4 py-4 text-xs text-[#D6D4CF]">
                          {app.email && <p>{app.email}</p>}
                          {app.whatsapp && <p>{app.whatsapp}</p>}
                        </td>
                        <td className="px-4 py-4 text-xs text-[#A1A09C]">
                          <p className="text-[#F5F3EF]">
                            Age {app.age} &middot; {app.neighborhood}
                          </p>
                          <p className="mt-1">{app.fridayVibe.join(', ')}</p>
                          {app.referredBy && <p className="mt-1">Vouch: {app.referredBy}</p>}
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-block rounded-full border border-[#2C2C2C] bg-[#0A0A0A] px-2.5 py-1 text-xs capitalize text-[#F5F3EF]">
                            {app.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {(['approved', 'waitlisted', 'rejected'] as const).map((next) => (
                              <button
                                key={next}
                                type="button"
                                disabled={busyId === app.id || app.status === next}
                                onClick={() => void handleUpdateApp(app.id, next)}
                                className="min-h-[34px] rounded-full border border-[#2C2C2C] px-3 text-xs capitalize text-[#F5F3EF] hover:border-[#F5C518] disabled:opacity-40"
                              >
                                {next === 'approved'
                                  ? 'Approve'
                                  : next === 'waitlisted'
                                    ? 'Waitlist'
                                    : 'Reject'}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {data && tab === 'rsvps' && (
          <section className="mt-6 space-y-5">
            {data.rsvps.length === 0 ? (
              <div className="rounded-xl border border-[#242424] bg-[#141414] p-10 text-center text-sm text-[#A1A09C]">
                No RSVPs yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#242424]">
                <table className="w-full min-w-[700px] border-collapse bg-[#141414] text-left text-sm">
                  <thead className="border-b border-[#242424] bg-[#0E0E0E] text-xs text-[#A1A09C]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Event</th>
                      <th className="px-4 py-3 font-medium">Guest</th>
                      <th className="px-4 py-3 font-medium">Contact</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#242424]">
                    {data.rsvps.map((rsvp) => {
                      const ev = data.events.find((e) => e.id === rsvp.eventId);
                      return (
                        <tr key={rsvp.id}>
                          <td className="px-4 py-4 font-medium text-[#F5F3EF]">
                            {ev?.title ?? rsvp.eventId}
                          </td>
                          <td className="px-4 py-4 text-[#F5C518]">@{rsvp.memberHandle}</td>
                          <td className="px-4 py-4 text-xs text-[#D6D4CF]">
                            {rsvp.email && <p>{rsvp.email}</p>}
                            {rsvp.whatsapp && <p>{rsvp.whatsapp}</p>}
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-block rounded-full border border-[#2C2C2C] bg-[#0A0A0A] px-2.5 py-1 text-xs capitalize text-[#F5F3EF]">
                              {rsvp.status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {(['confirmed', 'waitlisted', 'cancelled'] as const).map(
                                (next) => (
                                  <button
                                    key={next}
                                    type="button"
                                    disabled={busyId === rsvp.id || rsvp.status === next}
                                    onClick={() => void handleUpdateRsvp(rsvp.id, next)}
                                    className="min-h-[34px] rounded-full border border-[#2C2C2C] px-3 text-xs capitalize text-[#F5F3EF] hover:border-[#F5C518] disabled:opacity-40"
                                  >
                                    {next === 'confirmed'
                                      ? 'Confirm'
                                      : next === 'waitlisted'
                                        ? 'Waitlist'
                                        : 'Cancel'}
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {data && tab === 'analytics' && (
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Page visits', data.analytics.visits],
              ['Unique visitors', data.analytics.uniqueVisitors],
              ['Application starts', data.analytics.applicationStarts],
              ['Completed step 1', data.analytics.step1],
              ['Completed step 2', data.analytics.step2],
              ['Reached submit', data.analytics.step3],
              ['Submitted', data.analytics.submissions],
              ['Start-to-submit drop-off', `${data.analytics.dropOffStartToSubmitPct}%`],
              ['Duplicate attempts blocked', data.analytics.duplicates],
              ['Story passes saved', data.analytics.passesSaved],
              ['Confirmed RSVPs', data.analytics.rsvpsConfirmed],
              ['Waitlisted RSVPs', data.analytics.rsvpsWaitlisted],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-[#242424] bg-[#141414] p-5"
              >
                <p className="text-xs text-[#A1A09C]">{label}</p>
                <p className="font-display mt-2 text-3xl font-bold text-[#F5F3EF] tabular-nums">
                  {value}
                </p>
              </div>
            ))}
          </section>
        )}

        {data && tab === 'privacy' && (
          <section className="mt-6 space-y-4">
            {data.dataRequests.length === 0 ? (
              <div className="rounded-xl border border-[#242424] bg-[#141414] p-10 text-center text-sm text-[#A1A09C]">
                No privacy or data deletion requests yet.
              </div>
            ) : (
              data.dataRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#242424] bg-[#141414] p-5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold capitalize text-[#F5F3EF]">
                      {req.requestType} request
                    </span>
                    <span className="text-xs text-[#A1A09C]">{req.createdAt}</span>
                  </div>
                  <p className="mt-2 text-[#D6D4CF]">
                    {req.igHandle ? `@${req.igHandle}` : 'No handle'} &middot;{' '}
                    {req.email ?? 'No email'} &middot; {req.whatsapp ?? 'No WhatsApp'}
                  </p>
                  {req.details && (
                    <p className="mt-2 text-xs text-[#A1A09C]">{req.details}</p>
                  )}
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}
