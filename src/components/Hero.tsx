'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Maximize2, Pause, Play, X } from 'lucide-react';
import { NativeDialog } from './NativeDialog';

interface HeroProps {
  onOpenApply: () => void;
}

interface NetworkInformationLike {
  saveData?: boolean;
}

export function Hero({ onOpenApply }: HeroProps) {
  const modalTitleId = useId();
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(motionQuery.matches);
    syncMotion();
    motionQuery.addEventListener('change', syncMotion);

    const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
      .connection;
    if (conn?.saveData) setSaveData(true);

    return () => {
      motionQuery.removeEventListener('change', syncMotion);
    };
  }, []);

  const canPlayVideo = !reducedMotion && !saveData && !videoFailed;

  useEffect(() => {
    const inlineVid = inlineVideoRef.current;
    if (!inlineVid || !canPlayVideo) return;

    if (paused || expanded) {
      inlineVid.pause();
    } else {
      const p = inlineVid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Poster fallback remains visible if autoplay is blocked
        });
      }
    }
  }, [canPlayVideo, paused, expanded]);

  useEffect(() => {
    const modalVid = modalVideoRef.current;
    if (!modalVid || !canPlayVideo || !expanded) return;

    if (paused) {
      modalVid.pause();
    } else {
      const p = modalVid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
  }, [canPlayVideo, expanded, paused]);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full items-center border-b border-[#F5F3EF]/10 pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        {/* Left: Headline + Actions */}
        <div className="lg:col-span-7">
          <h1 className="font-display max-w-[14ch] text-[clamp(2.55rem,6.4vw,5.25rem)] font-bold tracking-[-0.04em] text-[#F5F3EF]">
            The experience is only as good as the people in the room.
          </h1>

          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#A1A09C] sm:text-lg">
            A 21+ social community in Mumbai built around social sports, intimate music
            rooms, and unscripted nights out.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenApply}
              className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#F5C518] px-7 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF]"
            >
              Apply for membership
            </button>

            <a
              href="#events"
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#2C2C2C] px-6 text-sm font-medium text-[#F5F3EF] transition-colors hover:border-[#F5F3EF]"
            >
              See upcoming events
              <ArrowDownRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Right (Desktop) / Centered Below Buttons (Mobile): Vertical 9:16 Event-Pass Reel */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="group relative w-[200px] rotate-[3deg] transition-transform duration-300 ease-out hover:rotate-0 sm:w-[230px] sm:max-w-[260px]">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setExpanded(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setExpanded(true);
                }
              }}
              aria-label="Open larger preview of TRIBE night reel"
              className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[16px] border border-[#F5F3EF]/25 bg-[#141414] shadow-[0_24px_56px_rgba(0,0,0,0.68)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C518]"
            >
              {/* Fallback poster image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/poster.jpg"
                alt="Inside a quiet corridor leading behind black velvet curtains at TRIBE"
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />

              {/* Autoplaying, muted, looped, inline vertical reel (hidden for reduced motion / data saver) */}
              {canPlayVideo && (
                <video
                  ref={inlineVideoRef}
                  src="/videos/night.mp4"
                  poster="/images/poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onError={() => setVideoFailed(true)}
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              )}

              {/* Subtle bottom pass sheen & expand cue */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0A0A0A]/80 to-transparent"
              />
              <div className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F3EF]/25 bg-[#0A0A0A]/60 text-[#F5F3EF] opacity-80 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
              </div>

              <div className="pointer-events-none absolute right-14 bottom-3.5 left-3.5">
                <p className="font-display text-sm font-bold tracking-[-0.02em] text-[#F5F3EF]">
                  TRIBE
                </p>
                <p className="text-[11px] text-[#D6D4CF]">Mumbai &middot; 21+</p>
              </div>
            </div>

            {/* Small Pause / Play button on the reel */}
            {canPlayVideo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused((prev) => !prev);
                }}
                aria-pressed={paused}
                aria-label={paused ? 'Play reel' : 'Pause reel'}
                className="absolute right-2.5 bottom-2.5 z-10 inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border border-[#F5F3EF]/30 bg-[#0A0A0A]/80 text-[#F5F3EF] transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
              >
                {paused ? (
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Vertical Reel Preview Modal (strictly capped at 360px wide) */}
      <NativeDialog
        open={expanded}
        onClose={() => setExpanded(false)}
        ariaLabelledBy={modalTitleId}
        variant="modal"
      >
        {expanded && (
          <motion.div
            data-dialog-panel
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[360px] overflow-hidden rounded-[18px] border border-[#F5F3EF]/25 bg-[#0A0A0A] shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
          >
            <h2 id={modalTitleId} className="sr-only">
              TRIBE night reel preview
            </h2>

            <button
              type="button"
              onClick={() => setExpanded(false)}
              autoFocus
              aria-label="Close reel preview"
              className="absolute top-3 right-3 z-20 inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#F5F3EF]/25 bg-[#0A0A0A]/80 text-[#F5F3EF] hover:border-[#F5C518] hover:text-[#F5C518]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[9/16] w-full bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/poster.jpg"
                alt="Inside a quiet corridor leading behind black velvet curtains at TRIBE"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              {canPlayVideo && (
                <video
                  ref={modalVideoRef}
                  src="/videos/night.mp4"
                  poster="/images/poster.jpg"
                  autoPlay={!paused}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onError={() => setVideoFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0A0A]/85 to-transparent"
              />

              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-bold text-[#F5F3EF]">TRIBE</p>
                  <p className="text-xs text-[#D6D4CF]">Mumbai &middot; 21+</p>
                </div>

                {canPlayVideo && (
                  <button
                    type="button"
                    onClick={() => setPaused((prev) => !prev)}
                    aria-pressed={paused}
                    aria-label={paused ? 'Play reel' : 'Pause reel'}
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#F5F3EF]/30 bg-[#0A0A0A]/80 text-[#F5F3EF] hover:border-[#F5C518] hover:text-[#F5C518]"
                  >
                    {paused ? (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </NativeDialog>
    </section>
  );
}
