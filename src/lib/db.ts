import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  SEED_EVENTS,
  type EventStatus,
  type PublicTribeEvent,
  type ServerTribeEvent,
} from '../data/tribeData';

export type ApplicationStatus = 'pending' | 'approved' | 'waitlisted' | 'rejected';
export type RsvpStatus = 'confirmed' | 'waitlisted' | 'cancelled';

export interface ApplicationRecord {
  id: string;
  passId: string;
  name: string;
  age: number;
  neighborhood: string;
  igHandle: string;
  email: string | null;
  whatsapp: string | null;
  fridayVibe: string[];
  referredBy: string | null;
  consentAccepted: boolean;
  consentAt: string;
  status: ApplicationStatus;
  adminNote: string | null;
  createdAt: string;
}

export interface RsvpRecord {
  id: string;
  eventId: string;
  memberHandle: string;
  email: string | null;
  whatsapp: string | null;
  consentAccepted: boolean;
  status: RsvpStatus;
  createdAt: string;
}

export interface EpisodeNotifyRecord {
  id: string;
  episodeId: string;
  igHandle: string;
  email: string | null;
  whatsapp: string | null;
  consentAccepted: boolean;
  createdAt: string;
}

export interface DataRequestRecord {
  id: string;
  requestType: 'delete' | 'access' | 'correct';
  igHandle: string | null;
  email: string | null;
  whatsapp: string | null;
  details: string;
  status: 'open' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface AnalyticsRecord {
  id: string;
  sessionId: string;
  eventName: string;
  step: number | null;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface AnalyticsSummary {
  visits: number;
  uniqueVisitors: number;
  applicationStarts: number;
  step1: number;
  step2: number;
  step3: number;
  submissions: number;
  duplicates: number;
  passesSaved: number;
  rsvpsConfirmed: number;
  rsvpsWaitlisted: number;
  dropOffStartToSubmitPct: number;
}

interface LocalDatabase {
  events: ServerTribeEvent[];
  applications: ApplicationRecord[];
  rsvps: RsvpRecord[];
  episodeNotifications: EpisodeNotifyRecord[];
  dataRequests: DataRequestRecord[];
  analytics: AnalyticsRecord[];
}

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const LOCAL_DB_PATH = IS_SERVERLESS
  ? path.join('/tmp', 'tribe-db.json')
  : path.join(process.cwd(), '.data', 'tribe-db.json');

const globalForDb = globalThis as typeof globalThis & {
  __tribeMemoryDb?: LocalDatabase;
};

function createFreshLocalDb(): LocalDatabase {
  return {
    events: [...SEED_EVENTS],
    applications: [],
    rsvps: [],
    episodeNotifications: [],
    dataRequests: [],
    analytics: [],
  };
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let cachedClient: SupabaseClient | null = null;
function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseServerConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: { persistSession: false, autoRefreshToken: false },
      }
    );
  }
  return cachedClient;
}

export function generatePassId(seed: string): string {
  const hash = crypto.createHash('sha256').update(`${seed}:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`).digest('hex');
  return `TRB-${hash.slice(0, 6).toUpperCase()}`;
}

async function readLocalDb(): Promise<LocalDatabase> {
  if (globalForDb.__tribeMemoryDb) {
    return globalForDb.__tribeMemoryDb;
  }

  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    const loaded: LocalDatabase = {
      events: parsed.events && parsed.events.length > 0 ? parsed.events : [...SEED_EVENTS],
      applications: parsed.applications ?? [],
      rsvps: parsed.rsvps ?? [],
      episodeNotifications: parsed.episodeNotifications ?? [],
      dataRequests: parsed.dataRequests ?? [],
      analytics: parsed.analytics ?? [],
    };
    globalForDb.__tribeMemoryDb = loaded;
    return loaded;
  } catch {
    // Never write to disk on a read path — serverless filesystems (/var/task) are read-only.
    const fresh = createFreshLocalDb();
    globalForDb.__tribeMemoryDb = fresh;
    return fresh;
  }
}

async function writeLocalDb(db: LocalDatabase): Promise<void> {
  globalForDb.__tribeMemoryDb = db;
  try {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    // Keep serving from in-memory fallback if filesystem is read-only (connect Supabase for durable prod storage)
    console.warn('[TRIBE db] Could not persist local JSON file, using memory fallback:', err);
  }
}

function toPublicEvent(
  ev: ServerTribeEvent,
  confirmedCount: number,
  waitlistCount: number
): PublicTribeEvent {
  const { exactAddress, ...rest } = ev;
  return {
    ...rest,
    confirmedCount,
    waitlistCount,
    hasExactAddress: Boolean(exactAddress && exactAddress.trim().length > 0),
  };
}

function mapSupabaseEvent(row: Record<string, unknown>): ServerTribeEvent {
  const fallback = SEED_EVENTS.find((e) => e.id === row.id);
  return {
    id: String(row.id),
    title: String(row.title),
    summary: String(row.summary),
    category: row.category as ServerTribeEvent['category'],
    status: row.status as EventStatus,
    dateLabel: (row.date_label as string | null) ?? null,
    timeLabel: (row.time_label as string | null) ?? null,
    neighborhood: (row.neighborhood as string | null) ?? null,
    publicAreaHint: String(row.public_area_hint),
    exactAddress: (row.exact_address as string | null) ?? null,
    dressCode: (row.dress_code as string | null) ?? null,
    entryAge: Number(row.entry_age ?? 21),
    ageNote: (row.age_note as string | null) ?? null,
    capacity: row.capacity === null || row.capacity === undefined ? null : Number(row.capacity),
    priceNote: (row.price_note as string | null) ?? null,
    description: String(row.description),
    highlights: fallback?.highlights ?? [],
    imageUrl: String(row.image_url),
    imageAlt: String(row.image_alt),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapSupabaseApp(row: Record<string, unknown>): ApplicationRecord {
  return {
    id: String(row.id),
    passId: String(row.pass_id),
    name: String(row.name),
    age: Number(row.age),
    neighborhood: String(row.neighborhood),
    igHandle: String(row.ig_handle),
    email: (row.email as string | null) ?? null,
    whatsapp: (row.whatsapp as string | null) ?? null,
    fridayVibe: Array.isArray(row.friday_vibe) ? (row.friday_vibe as string[]) : [],
    referredBy: (row.referred_by as string | null) ?? null,
    consentAccepted: Boolean(row.consent_accepted),
    consentAt: String(row.consent_at),
    status: row.status as ApplicationStatus,
    adminNote: (row.admin_note as string | null) ?? null,
    createdAt: String(row.created_at),
  };
}

function mapSupabaseRsvp(row: Record<string, unknown>): RsvpRecord {
  return {
    id: String(row.id),
    eventId: String(row.event_id),
    memberHandle: String(row.member_handle),
    email: (row.email as string | null) ?? null,
    whatsapp: (row.whatsapp as string | null) ?? null,
    consentAccepted: Boolean(row.consent_accepted),
    status: row.status as RsvpStatus,
    createdAt: String(row.created_at),
  };
}

export async function getPublicEvents(): Promise<PublicTribeEvent[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data: evRows, error } = await sb
      .from('events')
      .select(
        'id,title,summary,category,status,date_label,time_label,neighborhood,public_area_hint,exact_address,dress_code,entry_age,age_note,capacity,price_note,description,image_url,image_alt,sort_order'
      )
      .order('sort_order', { ascending: true });

    if (!error && evRows && evRows.length > 0) {
      const { data: rsvpRows } = await sb
        .from('event_rsvps')
        .select('event_id,status');

      const counts = new Map<string, { confirmed: number; waitlist: number }>();
      for (const r of rsvpRows ?? []) {
        const id = String(r.event_id);
        const cur = counts.get(id) ?? { confirmed: 0, waitlist: 0 };
        if (r.status === 'confirmed') cur.confirmed += 1;
        if (r.status === 'waitlisted') cur.waitlist += 1;
        counts.set(id, cur);
      }

      return evRows.map((row) => {
        const ev = mapSupabaseEvent(row as Record<string, unknown>);
        const c = counts.get(ev.id) ?? { confirmed: 0, waitlist: 0 };
        return toPublicEvent(ev, c.confirmed, c.waitlist);
      });
    }
  }

  const db = await readLocalDb();
  return [...db.events]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((ev) => {
      const confirmed = db.rsvps.filter((r) => r.eventId === ev.id && r.status === 'confirmed').length;
      const waitlist = db.rsvps.filter((r) => r.eventId === ev.id && r.status === 'waitlisted').length;
      return toPublicEvent(ev, confirmed, waitlist);
    });
}

export async function getServerEventById(eventId: string): Promise<ServerTribeEvent | null> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('events').select('*').eq('id', eventId).maybeSingle();
    if (!error && data) return mapSupabaseEvent(data as Record<string, unknown>);
  }
  const db = await readLocalDb();
  return db.events.find((e) => e.id === eventId) ?? null;
}

export async function getAllServerEvents(): Promise<ServerTribeEvent[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('events').select('*').order('sort_order', { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((row) => mapSupabaseEvent(row as Record<string, unknown>));
    }
  }
  const db = await readLocalDb();
  return [...db.events].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createApplication(input: {
  name: string;
  age: number;
  neighborhood: string;
  igHandle: string;
  email: string | null;
  whatsapp: string | null;
  fridayVibe: string[];
  referredBy: string | null;
}): Promise<{ ok: true; record: ApplicationRecord } | { ok: false; code: 'DUPLICATE' | 'ERROR'; message: string }> {
  const nowIso = new Date().toISOString();
  const passId = generatePassId(input.igHandle);
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data, error } = await sb
      .from('membership_applications')
      .insert({
        pass_id: passId,
        name: input.name,
        age: input.age,
        neighborhood: input.neighborhood,
        ig_handle: input.igHandle,
        email: input.email,
        whatsapp: input.whatsapp,
        friday_vibe: input.fridayVibe,
        referred_by: input.referredBy,
        consent_accepted: true,
        consent_at: nowIso,
        status: 'pending',
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          code: 'DUPLICATE',
          message: 'An application with that Instagram handle or email already exists.',
        };
      }
      return { ok: false, code: 'ERROR', message: 'Could not save your application right now.' };
    }

    return { ok: true, record: mapSupabaseApp(data as Record<string, unknown>) };
  }

  const db = await readLocalDb();
  const duplicateHandle = db.applications.some((a) => a.igHandle === input.igHandle);
  const duplicateEmail =
    input.email !== null && db.applications.some((a) => a.email && a.email === input.email);

  if (duplicateHandle || duplicateEmail) {
    return {
      ok: false,
      code: 'DUPLICATE',
      message: 'An application with that Instagram handle or email already exists.',
    };
  }

  const record: ApplicationRecord = {
    id: crypto.randomUUID(),
    passId,
    name: input.name,
    age: input.age,
    neighborhood: input.neighborhood,
    igHandle: input.igHandle,
    email: input.email,
    whatsapp: input.whatsapp,
    fridayVibe: input.fridayVibe,
    referredBy: input.referredBy,
    consentAccepted: true,
    consentAt: nowIso,
    status: 'pending',
    adminNote: null,
    createdAt: nowIso,
  };

  db.applications.unshift(record);
  await writeLocalDb(db);
  return { ok: true, record };
}

export async function createEventRsvp(input: {
  eventId: string;
  memberHandle: string;
  email: string | null;
  whatsapp: string | null;
}): Promise<
  | { ok: true; record: RsvpRecord; event: ServerTribeEvent; exactAddress: string | null }
  | { ok: false; code: 'NOT_FOUND' | 'DUPLICATE' | 'CLOSED' | 'ERROR'; message: string }
> {
  const event = await getServerEventById(input.eventId);
  if (!event) {
    return { ok: false, code: 'NOT_FOUND', message: 'Event not found.' };
  }
  if (event.status === 'past') {
    return { ok: false, code: 'CLOSED', message: 'This event has already ended.' };
  }

  const nowIso = new Date().toISOString();
  const sb = getSupabaseAdmin();

  if (sb) {
    const { count } = await sb
      .from('event_rsvps')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', input.eventId)
      .eq('status', 'confirmed');

    const confirmedCount = count ?? 0;
    const hasRoom =
      event.status === 'open' && (event.capacity === null || confirmedCount < event.capacity);
    const nextStatus: RsvpStatus = hasRoom ? 'confirmed' : 'waitlisted';

    const { data, error } = await sb
      .from('event_rsvps')
      .insert({
        event_id: input.eventId,
        member_handle: input.memberHandle,
        email: input.email,
        whatsapp: input.whatsapp,
        consent_accepted: true,
        status: nextStatus,
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          code: 'DUPLICATE',
          message: `You already have an RSVP on file for @${input.memberHandle}.`,
        };
      }
      return { ok: false, code: 'ERROR', message: 'Could not save your RSVP right now.' };
    }

    const record = mapSupabaseRsvp(data as Record<string, unknown>);
    return {
      ok: true,
      record,
      event,
      exactAddress: record.status === 'confirmed' ? event.exactAddress : null,
    };
  }

  const db = await readLocalDb();
  if (db.rsvps.some((r) => r.eventId === input.eventId && r.memberHandle === input.memberHandle)) {
    return {
      ok: false,
      code: 'DUPLICATE',
      message: `You already have an RSVP on file for @${input.memberHandle}.`,
    };
  }

  const confirmedCount = db.rsvps.filter(
    (r) => r.eventId === input.eventId && r.status === 'confirmed'
  ).length;
  const hasRoom =
    event.status === 'open' && (event.capacity === null || confirmedCount < event.capacity);
  const nextStatus: RsvpStatus = hasRoom ? 'confirmed' : 'waitlisted';

  const record: RsvpRecord = {
    id: crypto.randomUUID(),
    eventId: input.eventId,
    memberHandle: input.memberHandle,
    email: input.email,
    whatsapp: input.whatsapp,
    consentAccepted: true,
    status: nextStatus,
    createdAt: nowIso,
  };

  db.rsvps.unshift(record);
  await writeLocalDb(db);

  return {
    ok: true,
    record,
    event,
    exactAddress: record.status === 'confirmed' ? event.exactAddress : null,
  };
}

export async function lookupRsvpForGuest(input: {
  eventId: string;
  memberHandle: string;
  email: string | null;
  whatsapp: string | null;
}): Promise<{
  found: boolean;
  status?: RsvpStatus;
  exactAddress?: string | null;
  eventTitle?: string;
}> {
  const event = await getServerEventById(input.eventId);
  if (!event) return { found: false };

  let match: RsvpRecord | null = null;
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data } = await sb
      .from('event_rsvps')
      .select('*')
      .eq('event_id', input.eventId)
      .eq('member_handle', input.memberHandle)
      .maybeSingle();
    if (data) match = mapSupabaseRsvp(data as Record<string, unknown>);
  } else {
    const db = await readLocalDb();
    match =
      db.rsvps.find(
        (r) => r.eventId === input.eventId && r.memberHandle === input.memberHandle
      ) ?? null;
  }

  if (!match) return { found: false };

  const contactMatches =
    (Boolean(input.email) && match.email === input.email) ||
    (Boolean(input.whatsapp) && match.whatsapp === input.whatsapp);

  if (!contactMatches) return { found: false };

  return {
    found: true,
    status: match.status,
    eventTitle: event.title,
    exactAddress: match.status === 'confirmed' ? event.exactAddress : null,
  };
}

export async function createEpisodeNotification(input: {
  episodeId: string;
  igHandle: string;
  email: string | null;
  whatsapp: string | null;
}): Promise<{ ok: true } | { ok: false; code: 'DUPLICATE' | 'ERROR'; message: string }> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('episode_notifications').insert({
      episode_id: input.episodeId,
      ig_handle: input.igHandle,
      email: input.email,
      whatsapp: input.whatsapp,
      consent_accepted: true,
    });
    if (error) {
      if (error.code === '23505') {
        return { ok: false, code: 'DUPLICATE', message: 'Already signed up for this episode alert.' };
      }
      return { ok: false, code: 'ERROR', message: 'Could not save your alert request.' };
    }
    return { ok: true };
  }

  const db = await readLocalDb();
  if (
    db.episodeNotifications.some(
      (n) => n.episodeId === input.episodeId && n.igHandle === input.igHandle
    )
  ) {
    return { ok: false, code: 'DUPLICATE', message: 'Already signed up for this episode alert.' };
  }
  db.episodeNotifications.unshift({
    id: crypto.randomUUID(),
    episodeId: input.episodeId,
    igHandle: input.igHandle,
    email: input.email,
    whatsapp: input.whatsapp,
    consentAccepted: true,
    createdAt: new Date().toISOString(),
  });
  await writeLocalDb(db);
  return { ok: true };
}

export async function createDataRequest(input: {
  requestType: 'delete' | 'access' | 'correct';
  igHandle: string | null;
  email: string | null;
  whatsapp: string | null;
  details: string;
}): Promise<DataRequestRecord> {
  const record: DataRequestRecord = {
    id: crypto.randomUUID(),
    requestType: input.requestType,
    igHandle: input.igHandle,
    email: input.email,
    whatsapp: input.whatsapp,
    details: input.details,
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from('data_requests')
      .insert({
        request_type: input.requestType,
        ig_handle: input.igHandle,
        email: input.email,
        whatsapp: input.whatsapp,
        details: input.details,
        status: 'open',
      })
      .select('*')
      .single();
    if (data) {
      return {
        id: String(data.id),
        requestType: data.request_type as DataRequestRecord['requestType'],
        igHandle: (data.ig_handle as string | null) ?? null,
        email: (data.email as string | null) ?? null,
        whatsapp: (data.whatsapp as string | null) ?? null,
        details: String(data.details ?? ''),
        status: data.status as DataRequestRecord['status'],
        createdAt: String(data.created_at),
      };
    }
  }

  const db = await readLocalDb();
  db.dataRequests.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function recordAnalyticsEvent(input: {
  sessionId: string;
  eventName: string;
  step?: number;
  metadata?: Record<string, string | number | boolean>;
}): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb.from('analytics_events').insert({
      session_id: input.sessionId,
      event_name: input.eventName,
      step: input.step ?? null,
      metadata: input.metadata ?? {},
    });
    return;
  }

  const db = await readLocalDb();
  db.analytics.push({
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    eventName: input.eventName,
    step: input.step ?? null,
    metadata: input.metadata ?? {},
    createdAt: new Date().toISOString(),
  });
  // Cap local file analytics log cleanly
  if (db.analytics.length > 5000) {
    db.analytics = db.analytics.slice(-5000);
  }
  await writeLocalDb(db);
}

// ---------------------------------------------------------------------------
// Admin Queries & Mutations (never callable from public routes)
// ---------------------------------------------------------------------------

export async function listApplicationsAdmin(): Promise<ApplicationRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from('membership_applications')
      .select('*')
      .order('created_at', { ascending: false });
    return (data ?? []).map((row) => mapSupabaseApp(row as Record<string, unknown>));
  }
  const db = await readLocalDb();
  return db.applications;
}

export async function updateApplicationStatusAdmin(
  id: string,
  status: ApplicationStatus,
  adminNote?: string
): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from('membership_applications')
      .update({ status, admin_note: adminNote ?? null })
      .eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const target = db.applications.find((a) => a.id === id);
  if (!target) return false;
  target.status = status;
  if (adminNote !== undefined) target.adminNote = adminNote;
  await writeLocalDb(db);
  return true;
}

export async function listRsvpsAdmin(): Promise<RsvpRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from('event_rsvps')
      .select('*')
      .order('created_at', { ascending: false });
    return (data ?? []).map((row) => mapSupabaseRsvp(row as Record<string, unknown>));
  }
  const db = await readLocalDb();
  return db.rsvps;
}

export async function updateRsvpStatusAdmin(id: string, status: RsvpStatus): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('event_rsvps').update({ status }).eq('id', id);
    return !error;
  }
  const db = await readLocalDb();
  const target = db.rsvps.find((r) => r.id === id);
  if (!target) return false;
  target.status = status;
  await writeLocalDb(db);
  return true;
}

export async function getAnalyticsSummaryAdmin(): Promise<AnalyticsSummary> {
  let rows: Array<{ sessionId: string; eventName: string; step: number | null }> = [];
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from('analytics_events')
      .select('session_id,event_name,step')
      .order('created_at', { ascending: false })
      .limit(5000);
    rows = (data ?? []).map((r) => ({
      sessionId: String(r.session_id),
      eventName: String(r.event_name),
      step: r.step === null || r.step === undefined ? null : Number(r.step),
    }));
  } else {
    const db = await readLocalDb();
    rows = db.analytics;
  }

  const visitSessions = new Set<string>();
  const startSessions = new Set<string>();
  const step1Sessions = new Set<string>();
  const step2Sessions = new Set<string>();
  const step3Sessions = new Set<string>();
  let visits = 0;
  let submissions = 0;
  let duplicates = 0;
  let passesSaved = 0;
  let rsvpsConfirmed = 0;
  let rsvpsWaitlisted = 0;

  for (const r of rows) {
    switch (r.eventName) {
      case 'page_visit':
        visits += 1;
        visitSessions.add(r.sessionId);
        break;
      case 'application_start':
        startSessions.add(r.sessionId);
        break;
      case 'application_step':
        if (r.step === 1) step1Sessions.add(r.sessionId);
        if (r.step === 2) step2Sessions.add(r.sessionId);
        if (r.step === 3) step3Sessions.add(r.sessionId);
        break;
      case 'application_submit':
        submissions += 1;
        break;
      case 'application_duplicate':
        duplicates += 1;
        break;
      case 'pass_saved':
        passesSaved += 1;
        break;
      case 'rsvp_confirmed':
        rsvpsConfirmed += 1;
        break;
      case 'rsvp_waitlisted':
        rsvpsWaitlisted += 1;
        break;
    }
  }

  const applicationStarts = startSessions.size;
  const dropOffStartToSubmitPct =
    applicationStarts > 0
      ? Math.max(0, Math.round(((applicationStarts - submissions) / applicationStarts) * 100))
      : 0;

  return {
    visits,
    uniqueVisitors: visitSessions.size,
    applicationStarts,
    step1: step1Sessions.size,
    step2: step2Sessions.size,
    step3: step3Sessions.size,
    submissions,
    duplicates,
    passesSaved,
    rsvpsConfirmed,
    rsvpsWaitlisted,
    dropOffStartToSubmitPct,
  };
}

export async function listDataRequestsAdmin(): Promise<DataRequestRecord[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data } = await sb
      .from('data_requests')
      .select('*')
      .order('created_at', { ascending: false });
    return (data ?? []).map((row) => ({
      id: String(row.id),
      requestType: row.request_type as DataRequestRecord['requestType'],
      igHandle: (row.ig_handle as string | null) ?? null,
      email: (row.email as string | null) ?? null,
      whatsapp: (row.whatsapp as string | null) ?? null,
      details: String(row.details ?? ''),
      status: row.status as DataRequestRecord['status'],
      createdAt: String(row.created_at),
    }));
  }
  const db = await readLocalDb();
  return db.dataRequests;
}
