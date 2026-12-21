'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_POLAROIDS } from '@/data/tribeData';
import { EditorialImage } from './EditorialImage';

/**
 * Clean editorial photo slideshow below the hero displaying the three
 * snapshot photos that previously lived in the hero.
 */
export function PhotoSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = HERO_POLAROIDS.length;

  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);
  const active = HERO_POLAROIDS[activeIndex] ?? HERO_POLAROIDS[0]!;

  return (
    <section
      aria-label="Event snapshots slideshow"
      className="border-b border-[#F5F3EF]/10 bg-[#0A0A0A]/25 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold text-[#F5F3EF]">
              From the room
            </h2>
            <p className="mt-2 text-sm text-[#A1A09C]">
              Placeholder frames until your own event photography is added.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#2C2C2C] bg-[#141414] text-[#F5F3EF] transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#2C2C2C] bg-[#141414] text-[#F5F3EF] transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <figure className="overflow-hidden rounded-xl border border-[#2D2D2D]/80 bg-[#141414]/82 backdrop-blur-sm lg:col-span-8">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A]">
              <EditorialImage
                key={active.id}
                src={active.imageUrl}
                alt={active.imageAlt}
                fallbackTitle={active.caption}
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 border-t border-[#242424] px-5 py-3.5 text-sm">
              <span className="font-medium text-[#F5F3EF]">{active.caption}</span>
              <span className="text-xs text-[#A1A09C] tabular-nums">
                {activeIndex + 1} / {total}
              </span>
            </figcaption>
          </figure>

          <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1">
            {HERO_POLAROIDS.map((photo, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isSelected}
                  className={`flex flex-col overflow-hidden rounded-xl border text-left backdrop-blur-sm transition-colors lg:flex-row lg:items-center ${
                    isSelected
                      ? 'border-[#F5C518] bg-[#191919]/90'
                      : 'border-[#2D2D2D]/80 bg-[#141414]/82 hover:border-[#4A4A4A]'
                  }`}
                >
                  <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#0A0A0A] lg:aspect-square lg:w-[96px]">
                    <EditorialImage
                      src={photo.imageUrl}
                      alt={photo.imageAlt}
                      fallbackTitle={photo.caption}
                    />
                  </div>
                  <div className="p-3 lg:px-4">
                    <p className="text-xs font-medium text-[#F5F3EF] sm:text-sm">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
