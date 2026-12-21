'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { EventCategory, PublicTribeEvent } from '@/data/tribeData';
import { EditorialImage } from './EditorialImage';
import { EventDrawer } from './EventDrawer';
import { VibeMatcher } from './VibeMatcher';

const FILTER_TABS: EventCategory[] = ['All', 'Social Sports', 'Nightlife', 'Unfiltered'];

interface EventsSectionProps {
  initialEvents: PublicTribeEvent[];
  onOpenApply: (prefillVibes?: string[]) => void;
}

export function EventsSection({ initialEvents, onOpenApply }: EventsSectionProps) {
  const [events, setEvents] = useState<PublicTribeEvent[]>(initialEvents);
  const [activeCategory, setActiveCategory] = useState<EventCategory>('All');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return events;
    return events.filter((ev) => ev.category === activeCategory);
  }, [activeCategory, events]);

  const selectedEvent = useMemo(
    () => events.find((ev) => ev.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const refreshEvents = async () => {
    try {
      const res = await fetch('/api/events', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { events?: PublicTribeEvent[] };
      if (Array.isArray(data.events)) {
        setEvents(data.events);
      }
    } catch {
      // Keep current list on transient network errors
    }
  };

  return (
    <section
      id="events"
      className="scroll-mt-[72px] border-b border-[#F5F3EF]/10 bg-[#0A0A0A]/25 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 border-b border-[#242424] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold text-[#F5F3EF]">
              Events
            </h2>
            <p className="mt-3 max-w-[54ch] text-base text-[#A1A09C]">
              Dates, capacity, and venue entry age are shown on each listing. Exact venue
              addresses are shared only with confirmed guests.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter events by category"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab)}
                  className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
                    active
                      ? 'border-[#F5C518] bg-[#F5C518] text-[#0A0A0A]'
                      : 'border-[#262626] bg-[#141414] text-[#D6D4CF] hover:border-[#3D3D3D] hover:text-[#F5F3EF]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#242424] bg-[#141414] p-10 text-center">
            <p className="text-base font-medium text-[#F5F3EF]">
              No events in this category yet.
            </p>
            <p className="mt-2 text-sm text-[#A1A09C]">
              Dates will be announced to applicants first.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => {
              const remaining =
                event.capacity !== null
                  ? Math.max(0, event.capacity - event.confirmedCount)
                  : null;
              const isFull = remaining === 0 && event.capacity !== null;
              const statusLabel =
                event.status === 'past'
                  ? 'Ended'
                  : event.status === 'upcoming'
                    ? 'To be announced'
                    : isFull || event.status === 'waitlist'
                      ? 'Waitlist open'
                      : 'Open';

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelectedEventId(event.id)}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#2D2D2D]/80 bg-[#141414]/82 text-left backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#4F4F4F] hover:bg-[#191919]/92"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A]">
                    <EditorialImage
                      src={event.imageUrl}
                      alt={event.imageAlt}
                      fallbackTitle={event.title}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A09C]">
                        <span>{event.dateLabel ?? 'To be announced'}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-medium ${
                            statusLabel === 'Open' ? 'text-[#22C55E]' : 'text-[#D6D4CF]'
                          }`}
                        >
                          {statusLabel === 'Open' && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[#22C55E]"
                              aria-hidden="true"
                            />
                          )}
                          {statusLabel}
                        </span>
                      </div>

                      <h3 className="font-display mt-3 text-2xl font-bold text-[#F5F3EF]">
                        {event.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#A1A09C]">
                        {event.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#242424] pt-4 text-sm">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[#E3E1DC]">
                          <MapPin className="h-4 w-4 shrink-0 text-[#A1A09C]" />
                          <span>{event.neighborhood ?? 'Location to be announced'}</span>
                        </div>
                        <p className="text-xs text-[#A1A09C] tabular-nums">
                          Entry age: {event.entryAge}+ &middot;{' '}
                          {remaining !== null
                            ? `${remaining} of ${event.capacity} spots left`
                            : 'Capacity to be announced'}
                        </p>
                        {event.capacity !== null && (
                          <div
                            className="mt-2 h-1 w-full max-w-[190px] overflow-hidden rounded-full bg-[#262626]"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-[#F5C518] transition-all duration-300"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((event.confirmedCount / event.capacity) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>

                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2A2A2A] text-[#F5F3EF] transition-colors group-hover:border-[#F5C518] group-hover:bg-[#F5C518] group-hover:text-[#0A0A0A]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <VibeMatcher onApplyWithVibes={(vibes) => onOpenApply(vibes)} />
      </div>

      <EventDrawer
        event={selectedEvent}
        onClose={() => setSelectedEventId(null)}
        onRsvpChanged={refreshEvents}
        onOpenApply={() => {
          setSelectedEventId(null);
          onOpenApply();
        }}
      />
    </section>
  );
}
