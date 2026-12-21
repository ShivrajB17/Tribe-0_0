'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, Check, Clock, Lock, MapPin, ShieldAlert, Users, X } from 'lucide-react';
import type { PublicTribeEvent } from '@/data/tribeData';
import { trackEvent } from '@/lib/analytics';
import { normalizeInstagramHandle } from '@/lib/validation';
import { EditorialImage } from './EditorialImage';
import { NativeDialog } from './NativeDialog';

interface EventDrawerProps {
  event: PublicTribeEvent | null;
  onClose: () => void;
  onRsvpChanged: () => Promise<void>;
  onOpenApply: () => void;
}

export function EventDrawer({
  event,
  onClose,
  onRsvpChanged,
  onOpenApply,
}: EventDrawerProps) {
  const titleId = useId();
  const handleId = useId();
  const emailId = useId();
  const whatsappId = useId();
  const consentId = useId();

  const [mode, setMode] = useState<'rsvp' | 'check'>('rsvp');
  const [igHandle, setIgHandle] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [formStartedAt, setFormStartedAt] = useState<number>(Date.now());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    status: 'confirmed' | 'waitlisted' | 'cancelled';
    exactAddress: string | null;
    memberHandle: string;
  } | null>(null);

  useEffect(() => {
    setMode('rsvp');
    setIgHandle('');
    setEmail('');
    setWhatsapp('');
    setConsent(false);
    setWebsite('');
    setFormStartedAt(Date.now());
    setLoading(false);
    setError(null);
    setResult(null);
  }, [event?.id]);

  const remaining =
    event && event.capacity !== null
      ? Math.max(0, event.capacity - event.confirmedCount)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'rsvp' ? '/api/rsvp' : '/api/rsvp/check';
      const payload =
        mode === 'rsvp'
          ? {
              eventId: event.id,
              memberHandle: igHandle,
              email,
              whatsapp,
              consentAccepted: consent,
              website,
              formStartedAt,
            }
          : {
              eventId: event.id,
              memberHandle: igHandle,
              email,
              whatsapp,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: string;
        status?: 'confirmed' | 'waitlisted' | 'cancelled';
        exactAddress?: string | null;
        rsvp?: {
          status: 'confirmed' | 'waitlisted' | 'cancelled';
          exactAddress: string | null;
          memberHandle: string;
        };
      };

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      if (mode === 'rsvp' && data.rsvp) {
        setResult(data.rsvp);
        trackEvent(data.rsvp.status === 'confirmed' ? 'rsvp_confirmed' : 'rsvp_waitlisted', {
          metadata: { eventId: event.id },
        });
        await onRsvpChanged();
      } else if (mode === 'check' && data.status) {
        setResult({
          status: data.status,
          exactAddress: data.exactAddress ?? null,
          memberHandle: normalizeInstagramHandle(igHandle),
        });
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <NativeDialog
      open={Boolean(event)}
      onClose={onClose}
      ariaLabelledBy={titleId}
      variant="drawer"
    >
      {event && (
        <motion.aside
          data-dialog-panel
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-[100dvh] w-full max-w-[540px] flex-col border-l border-[#242424] bg-[#141414]"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[#242424] px-5 py-4 sm:px-7">
            <h2
              id={titleId}
              className="font-display pr-4 text-xl font-bold text-[#F5F3EF]"
            >
              {event.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close event details"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#242424] bg-[#0A0A0A] text-[#F5F3EF] transition-colors hover:border-[#F5C518]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#0A0A0A]">
              <EditorialImage
                src={event.imageUrl}
                alt={event.imageAlt}
                fallbackTitle={event.title}
              />
            </div>

            <p className="mt-5 text-base leading-relaxed text-[#D6D4CF]">
              {event.description}
            </p>

            {/* Key Facts */}
            <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#242424] bg-[#0A0A0A] p-4 sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#A1A09C]">
                  <Calendar className="h-3.5 w-3.5" /> Date
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#F5F3EF]">
                  {event.dateLabel ?? 'To be announced'}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#A1A09C]">
                  <Clock className="h-3.5 w-3.5" /> Time
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#F5F3EF]">
                  {event.timeLabel ?? 'To be announced'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-xs text-[#A1A09C]">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </dt>
                <dd className="mt-1 text-sm text-[#F5F3EF]">{event.publicAreaHint}</dd>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#A1A09C]">
                  <Lock className="h-3 w-3" /> Exact address is revealed only to confirmed
                  guests.
                </p>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#A1A09C]">
                  <Users className="h-3.5 w-3.5" /> Capacity
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#F5F3EF] tabular-nums">
                  {event.capacity !== null
                    ? `${remaining} of ${event.capacity} spots left`
                    : 'To be announced'}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-[#A1A09C]">
                  <ShieldAlert className="h-3.5 w-3.5" /> Venue entry age
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F5F3EF]">
                  {event.entryAge}+ with photo ID
                </dd>
              </div>
              {event.ageNote && (
                <div className="border-t border-[#242424] pt-3 sm:col-span-2">
                  <p className="text-xs leading-relaxed text-[#A1A09C]">{event.ageNote}</p>
                </div>
              )}
              {event.dressCode && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#A1A09C]">Dress note</dt>
                  <dd className="mt-1 text-sm text-[#F5F3EF]">{event.dressCode}</dd>
                </div>
              )}
            </dl>

            {/* RSVP / Check Status */}
            <div className="mt-7 pb-6">
              {event.status === 'past' ? (
                <div className="rounded-xl border border-[#242424] bg-[#0A0A0A] p-5">
                  <p className="text-sm text-[#D6D4CF]">
                    This event has ended. Apply to hear about upcoming dates first.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenApply}
                    className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A]"
                  >
                    Apply for membership
                  </button>
                </div>
              ) : result ? (
                <div
                  className={`rounded-xl border bg-[#0A0A0A] p-5 ${
                    result.status === 'confirmed'
                      ? 'border-[#22C55E]/50'
                      : 'border-[#333333]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EF]">
                    {result.status === 'confirmed' && (
                      <Check className="h-4 w-4 text-[#22C55E]" />
                    )}
                    <span>
                      {result.status === 'confirmed'
                        ? 'RSVP confirmed'
                        : result.status === 'waitlisted'
                          ? 'You are on the waitlist'
                          : 'RSVP cancelled'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#A1A09C]">
                    Instagram: <span className="text-[#F5F3EF]">@{result.memberHandle}</span>
                  </p>

                  {result.status === 'confirmed' ? (
                    <div className="mt-4 rounded-lg border border-[#242424] bg-[#141414] p-4">
                      <p className="text-xs text-[#A1A09C]">Exact venue address</p>
                      <p className="mt-1 text-sm font-medium text-[#F5F3EF]">
                        {result.exactAddress
                          ? result.exactAddress
                          : 'To be announced — we will send the exact address to your email or WhatsApp once locked.'}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-[#A1A09C]">
                      The exact venue address stays hidden until a confirmed spot opens up.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="mt-4 text-sm text-[#A1A09C] underline underline-offset-4 hover:text-[#F5F3EF]"
                  >
                    Use another handle
                  </button>
                </div>
              ) : (
                <div>
                  <div className="mb-4 flex gap-2 border-b border-[#242424] pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('rsvp');
                        setError(null);
                      }}
                      className={`min-h-[40px] rounded-full px-4 text-sm font-medium ${
                        mode === 'rsvp'
                          ? 'bg-[#242424] text-[#F5F3EF]'
                          : 'text-[#A1A09C] hover:text-[#F5F3EF]'
                      }`}
                    >
                      {remaining === 0 || event.status !== 'open'
                        ? 'Join waitlist'
                        : 'RSVP for this event'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('check');
                        setError(null);
                      }}
                      className={`min-h-[40px] rounded-full px-4 text-sm font-medium ${
                        mode === 'check'
                          ? 'bg-[#242424] text-[#F5F3EF]'
                          : 'text-[#A1A09C] hover:text-[#F5F3EF]'
                      }`}
                    >
                      Already confirmed?
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {/* Hidden honeypot field */}
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="hidden"
                    />

                    <div>
                      <label htmlFor={handleId} className="block text-sm text-[#D6D4CF]">
                        Instagram handle
                      </label>
                      <div className="mt-1.5 flex items-stretch rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] focus-within:border-[#F5C518]">
                        <span className="flex items-center border-r border-[#242424] px-3 text-sm text-[#A1A09C]">
                          @
                        </span>
                        <input
                          id={handleId}
                          type="text"
                          required
                          value={igHandle}
                          onChange={(e) => setIgHandle(e.target.value)}
                          onBlur={() => {
                            if (igHandle) setIgHandle(normalizeInstagramHandle(igHandle));
                          }}
                          placeholder="yourhandle"
                          autoCapitalize="none"
                          spellCheck={false}
                          className="min-h-[46px] w-full bg-transparent px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:outline-none"
                        />
                      </div>
                    </div>

                    <p className="text-xs text-[#A1A09C]">
                      Add an email address, a WhatsApp number, or both.
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={emailId} className="block text-sm text-[#D6D4CF]">
                          Email
                        </label>
                        <input
                          id={emailId}
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor={whatsappId} className="block text-sm text-[#D6D4CF]">
                          WhatsApp number
                        </label>
                        <input
                          id={whatsappId}
                          type="tel"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          className="mt-1.5 min-h-[46px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                        />
                      </div>
                    </div>

                    {mode === 'rsvp' && (
                      <label
                        htmlFor={consentId}
                        className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#A1A09C]"
                      >
                        <input
                          id={consentId}
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5C518]"
                        />
                        <span>
                          I confirm I meet the {event.entryAge}+ venue entry age and agree
                          to the{' '}
                          <Link href="/privacy" className="underline hover:text-[#F5F3EF]">
                            Privacy Policy
                          </Link>
                          ,{' '}
                          <Link href="/terms" className="underline hover:text-[#F5F3EF]">
                            Terms
                          </Link>
                          , and{' '}
                          <Link href="/conduct" className="underline hover:text-[#F5F3EF]">
                            Code of Conduct
                          </Link>
                          .
                        </span>
                      </label>
                    )}

                    {error && (
                      <p role="alert" className="text-sm text-[#F5C518]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF] disabled:opacity-60"
                    >
                      {loading
                        ? 'Checking...'
                        : mode === 'check'
                          ? 'Check RSVP & address'
                          : remaining === 0 || event.status !== 'open'
                            ? 'Join waitlist'
                            : 'Confirm RSVP'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </NativeDialog>
  );
}
