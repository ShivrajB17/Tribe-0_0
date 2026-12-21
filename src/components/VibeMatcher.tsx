'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { FRIDAY_VIBE_OPTIONS } from '@/data/tribeData';

type VibeOption = (typeof FRIDAY_VIBE_OPTIONS)[number];
type PaceKey = 'social' | 'active' | 'music';
type CrewKey = 'solo' | 'plusone' | 'group';

interface Recommendation {
  title: string;
  description: string;
  suggestedVibes: VibeOption[];
  targetEventId: string;
}

const PACE_OPTIONS: Array<{ id: PaceKey; label: string; hint: string }> = [
  { id: 'active', label: 'Competitive & social', hint: 'Games, drinks, easy icebreakers' },
  { id: 'music', label: 'Late-night music', hint: 'Small dark rooms, good selectors' },
  { id: 'social', label: 'Candid & unscripted', hint: 'Real conversation, zero small talk' },
];

const CREW_OPTIONS: Array<{ id: CrewKey; label: string }> = [
  { id: 'solo', label: 'Coming solo' },
  { id: 'plusone', label: 'With a plus-one' },
  { id: 'group', label: 'With a group' },
];

function getRecommendation(pace: PaceKey, crew: CrewKey): Recommendation {
  if (pace === 'active') {
    return {
      title: 'Pickleball Rave',
      description:
        crew === 'solo'
          ? 'Rotating doubles makes coming solo effortless — you switch partners through the evening.'
          : 'Courtside music and shuffled pairs keep the night moving beyond just your own table.',
      suggestedVibes: ['Pickleball & drinks'],
      targetEventId: 'pickleball-rave',
    };
  }
  if (pace === 'music') {
    return {
      title: 'Secret Room Session',
      description:
        crew === 'group'
          ? 'Capped capacity keeps the floor comfortable — RSVP together early before the waitlist opens.'
          : 'An intimate room built for music and unhurried nights out rather than overcrowded clubs.',
      suggestedVibes: ['Rooftop session', 'Live music'],
      targetEventId: 'secret-room-session',
    };
  }
  return {
    title: 'TRIBE Unfiltered Live Taping',
    description:
      crew === 'solo'
        ? 'Live room taping with opt-out camera seating available — easy to jump into conversations.'
        : 'Unscripted room games and candid filming live in Mumbai. Dates announced to applicants first.',
    suggestedVibes: ['House party', 'Bar hopping'],
    targetEventId: 'tribe-unfiltered-taping',
  };
}

interface VibeMatcherProps {
  onApplyWithVibes: (vibes: string[]) => void;
}

export function VibeMatcher({ onApplyWithVibes }: VibeMatcherProps) {
  const [pace, setPace] = useState<PaceKey>('active');
  const [crew, setCrew] = useState<CrewKey>('solo');

  const rec = getRecommendation(pace, crew);

  const jumpToEvent = () => {
    const el = document.getElementById('events');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mt-12 overflow-hidden rounded-2xl border border-[#2D2D2D]/85 bg-[#141414]/82 p-6 backdrop-blur-sm sm:p-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#F5F3EF] sm:text-3xl">
              Not sure which room fits you?
            </h3>
            <p className="mt-1.5 text-sm text-[#A1A09C]">
              Pick your pace and crew — we&rsquo;ll point you to the right format.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[#D6D4CF]">Your pace</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PACE_OPTIONS.map((opt) => {
                const active = pace === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPace(opt.id)}
                    className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                      active
                        ? 'border-[#F5C518] bg-[#F5C518]/12 text-[#F5F3EF]'
                        : 'border-[#2A2A2A] bg-[#0A0A0A]/70 text-[#D6D4CF] hover:border-[#4A4A4A]'
                    }`}
                  >
                    <span className="block text-sm font-semibold">{opt.label}</span>
                    <span className="mt-0.5 block text-xs text-[#A1A09C]">{opt.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#D6D4CF]">Your crew</p>
            <div className="flex flex-wrap gap-2">
              {CREW_OPTIONS.map((opt) => {
                const active = crew === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCrew(opt.id)}
                    className={`min-h-[42px] rounded-full border px-4 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#F5F3EF] bg-[#F5F3EF] text-[#0A0A0A]'
                        : 'border-[#2A2A2A] bg-[#0A0A0A]/70 text-[#D6D4CF] hover:border-[#4A4A4A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex h-full flex-col justify-between rounded-xl border border-[#2D2D2D] bg-[#0A0A0A]/85 p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[#A1A09C]">Best match</p>
            <h4 className="font-display mt-2 text-2xl font-bold text-[#F5F3EF]">
              {rec.title}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A1A09C]">
              {rec.description}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => onApplyWithVibes(rec.suggestedVibes)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF]"
            >
              Apply with this vibe
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={jumpToEvent}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#2C2C2C] px-5 text-sm font-medium text-[#D6D4CF] transition-colors hover:border-[#F5F3EF] hover:text-[#F5F3EF]"
            >
              View event details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
