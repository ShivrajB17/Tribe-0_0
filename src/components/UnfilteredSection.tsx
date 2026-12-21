'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Bell, Check, Play } from 'lucide-react';
import { UNFILTERED_EPISODES, type UnfilteredEpisode } from '@/data/tribeData';
import { normalizeInstagramHandle } from '@/lib/validation';
import { EditorialImage } from './EditorialImage';
import { VideoModal } from './VideoModal';

export function UnfilteredSection() {
  const handleId = useId();
  const contactId = useId();
  const consentId = useId();

  const [selectedId, setSelectedId] = useState(UNFILTERED_EPISODES[0]!.id);
  const [activeVideo, setActiveVideo] = useState<UnfilteredEpisode | null>(null);

  const [igHandle, setIgHandle] = useState('');
  const [contact, setContact] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notified, setNotified] = useState<Record<string, boolean>>({});

  const selected =
    UNFILTERED_EPISODES.find((ep) => ep.id === selectedId) ?? UNFILTERED_EPISODES[0]!;

  const handleNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const isEmail = contact.includes('@');
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          episodeId: selected.id,
          igHandle,
          email: isEmail ? contact : '',
          whatsapp: isEmail ? '' : contact,
          consentAccepted: consent,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not save your alert.');
        setSubmitting(false);
        return;
      }
      setNotified((prev) => ({ ...prev, [selected.id]: true }));
      setIgHandle('');
      setContact('');
      setConsent(false);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="unfiltered"
      className="scroll-mt-[72px] border-b border-[#F5F3EF]/10 bg-[#0A0A0A]/35 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 border-b border-[#242424] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold text-[#F5F3EF]">
              TRIBE Unfiltered
            </h2>
            <p className="mt-3 max-w-[54ch] text-base text-[#A1A09C]">
              Unscripted games and conversations filmed in Mumbai. Videos stay poster-only
              until you tap to watch, keeping mobile data light.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select episode"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto"
          >
            {UNFILTERED_EPISODES.map((ep, idx) => {
              const active = ep.id === selected.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedId(ep.id);
                    setError(null);
                  }}
                  className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
                    active
                      ? 'border-[#F5F3EF] bg-[#F5F3EF] text-[#0A0A0A]'
                      : 'border-[#262626] bg-[#141414] text-[#D6D4CF] hover:border-[#3D3D3D]'
                  }`}
                >
                  Episode 0{idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Poster stage (video never loads until tapped) */}
          <div className="lg:col-span-8">
            <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#242424] bg-[#141414]">
              <EditorialImage
                src={selected.posterUrl}
                alt={selected.posterAlt}
                fallbackTitle={selected.title}
              />
              <div
                className="absolute inset-0 bg-[#0A0A0A]/45 transition-colors group-hover:bg-[#0A0A0A]/35"
                aria-hidden="true"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <button
                  type="button"
                  onClick={() => setActiveVideo(selected)}
                  aria-label={`Open ${selected.title}`}
                  className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F5C518] text-[#0A0A0A] transition-transform duration-150 hover:scale-105"
                >
                  <Play className="ml-1 h-7 w-7 fill-current" />
                </button>
                <p className="mt-4 text-sm font-medium text-[#F5F3EF]">
                  {selected.videoUrl ? 'Tap to load video' : 'Release date to be announced'}
                </p>
              </div>
            </div>
          </div>

          {/* Episode info + Notify */}
          <div className="rounded-xl border border-[#2D2D2D]/80 bg-[#141414]/82 p-6 backdrop-blur-sm lg:col-span-4">
            <h3 className="font-display text-2xl font-bold text-[#F5F3EF]">
              {selected.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A09C]">
              {selected.tagline}
            </p>
            <p className="mt-4 text-xs text-[#D6D4CF]">
              {selected.runtime ? `Runtime: ${selected.runtime}` : 'Runtime to be announced'}
              {' · '}
              {selected.location ?? 'Location to be announced'}
            </p>

            <div className="mt-6 border-t border-[#242424] pt-5">
              {selected.status === 'available' && selected.videoUrl ? (
                <button
                  type="button"
                  onClick={() => setActiveVideo(selected)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch episode
                </button>
              ) : notified[selected.id] ? (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#22C55E]/40 bg-[#0A0A0A] p-4 text-sm text-[#F5F3EF]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                  <span>You&rsquo;re on the alert list for this episode.</span>
                </div>
              ) : (
                <form onSubmit={handleNotify} noValidate className="space-y-3">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-[#F5F3EF]">
                    <Bell className="h-4 w-4 text-[#A1A09C]" />
                    Notify me when it drops
                  </p>
                  <div>
                    <label htmlFor={handleId} className="sr-only">
                      Instagram handle
                    </label>
                    <input
                      id={handleId}
                      type="text"
                      value={igHandle}
                      onChange={(e) => setIgHandle(e.target.value)}
                      onBlur={() => {
                        if (igHandle) setIgHandle(normalizeInstagramHandle(igHandle));
                      }}
                      placeholder="Instagram handle"
                      autoCapitalize="none"
                      className="min-h-[44px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor={contactId} className="sr-only">
                      Email or WhatsApp number
                    </label>
                    <input
                      id={contactId}
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="Email or WhatsApp number"
                      className="min-h-[44px] w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-3 text-sm text-[#F5F3EF] placeholder:text-[#73726E] focus:border-[#F5C518] focus:outline-none"
                    />
                  </div>
                  <label
                    htmlFor={consentId}
                    className="flex cursor-pointer items-start gap-2.5 text-xs text-[#A1A09C]"
                  >
                    <input
                      id={consentId}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5C518]"
                    />
                    <span>
                      I agree to the{' '}
                      <Link href="/privacy" className="underline hover:text-[#F5F3EF]">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {error && (
                    <p role="alert" className="text-xs text-[#F5C518]">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A] disabled:opacity-60"
                  >
                    {submitting ? 'Saving...' : 'Notify me'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <VideoModal episode={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
