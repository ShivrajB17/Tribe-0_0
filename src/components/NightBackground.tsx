'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { NIGHT_SCENES, type NightScene } from '@/data/tribeData';

interface NetworkInformationLike {
  saveData?: boolean;
}

interface SceneLayerProps {
  scene: NightScene;
  isActive: boolean;
  shouldMountVideo: boolean;
  isMobile: boolean;
  paused: boolean;
  reducedMotion: boolean;
  saveData: boolean;
}

function SceneLayer({
  scene,
  isActive,
  shouldMountVideo,
  isMobile,
  paused,
  reducedMotion,
  saveData,
}: SceneLayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const selectedVideoUrl = isMobile
    ? scene.mobileVideoUrl || scene.desktopVideoUrl
    : scene.desktopVideoUrl;

  const canUseVideo =
    Boolean(selectedVideoUrl) &&
    shouldMountVideo &&
    !videoFailed &&
    !reducedMotion &&
    !saveData;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !canUseVideo) return;

    if (isActive && !paused) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } else {
      vid.pause();
    }
  }, [canUseVideo, isActive, paused]);

  const objectPosition = scene.objectPosition ?? '50% 50%';

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 transition-opacity ${
        reducedMotion ? 'duration-0' : 'duration-700 ease-out'
      } ${isActive ? 'opacity-100' : 'opacity-0'}`}
    >
      {!posterFailed ? (
        <picture className="block h-full w-full">
          <source media="(max-width: 767px)" srcSet={scene.mobilePosterUrl} />
          <img
            src={scene.desktopPosterUrl}
            alt=""
            loading={isActive ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setPosterFailed(true)}
            style={{ objectPosition }}
            className="h-full w-full object-cover"
          />
        </picture>
      ) : (
        <div className="poster-fallback h-full w-full" />
      )}

      {canUseVideo && (
        <video
          ref={videoRef}
          src={selectedVideoUrl}
          poster={isMobile ? scene.mobilePosterUrl : scene.desktopPosterUrl}
          muted
          loop
          playsInline
          preload={isActive ? 'auto' : 'metadata'}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          style={{ objectPosition }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export function NightBackground() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncPreferences = () => {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
      if (motionQuery.matches) setPaused(true);
    };

    syncPreferences();
    mobileQuery.addEventListener('change', syncPreferences);
    motionQuery.addEventListener('change', syncPreferences);

    const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
      .connection;
    if (conn?.saveData) setSaveData(true);

    return () => {
      mobileQuery.removeEventListener('change', syncPreferences);
      motionQuery.removeEventListener('change', syncPreferences);
    };
  }, []);

  useEffect(() => {
    const elements = NIGHT_SCENES.map((scene) => document.getElementById(scene.sectionId)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const updateActiveByViewportCenter = () => {
      const targetY = window.innerHeight * 0.45;
      let bestIndex = 0;
      let bestDistance = Number.POSITIVE_INFINITY;

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const sceneIdx = NIGHT_SCENES.findIndex((s) => s.sectionId === el.id);
        if (sceneIdx === -1) return;

        if (rect.top <= targetY && rect.bottom >= targetY) {
          bestIndex = sceneIdx;
          bestDistance = 0;
          return;
        }
        const dist = Math.min(Math.abs(rect.top - targetY), Math.abs(rect.bottom - targetY));
        if (dist < bestDistance) {
          bestDistance = dist;
          bestIndex = sceneIdx;
        }
      });

      setActiveIndex(bestIndex);
    };

    const observer = new IntersectionObserver(updateActiveByViewportCenter, {
      rootMargin: '-25% 0px -25% 0px',
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', updateActiveByViewportCenter, { passive: true });
    window.addEventListener('resize', updateActiveByViewportCenter, { passive: true });
    updateActiveByViewportCenter();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateActiveByViewportCenter);
      window.removeEventListener('resize', updateActiveByViewportCenter);
    };
  }, []);

  const scrollToScene = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const activeScene = NIGHT_SCENES[activeIndex] ?? NIGHT_SCENES[0]!;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0A0A0A]">
        {NIGHT_SCENES.map((scene, index) => (
          <SceneLayer
            key={scene.id}
            scene={scene}
            isActive={index === activeIndex}
            shouldMountVideo={Math.abs(index - activeIndex) <= 1}
            isMobile={isMobile}
            paused={paused}
            reducedMotion={reducedMotion}
            saveData={saveData}
          />
        ))}
        <div className="absolute inset-0 bg-[#0A0A0A]/58" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/65 via-transparent to-[#0A0A0A]/80"
          aria-hidden="true"
        />
      </div>

      <nav
        aria-label="Jump to a moment in the night"
        className="fixed right-4 bottom-4 z-30 flex items-center gap-1.5 rounded-full border border-[#2D2D2D] bg-[#0A0A0A]/85 p-1.5 backdrop-blur-md sm:right-6 sm:bottom-6"
      >
        <div className="flex items-center gap-0.5 px-1">
          {NIGHT_SCENES.map((scene, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => scrollToScene(scene.sectionId)}
                aria-label={`Jump to ${scene.label}`}
                aria-current={isActive ? 'true' : undefined}
                title={scene.label}
                className="group inline-flex h-[36px] min-w-[26px] items-center justify-center rounded-full px-1 transition-colors hover:bg-[#1C1C1C]"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-5 bg-[#F5C518]'
                      : 'w-2 bg-[#F5F3EF]/35 group-hover:bg-[#F5F3EF]/80'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="hidden h-5 w-px bg-[#2D2D2D] sm:inline-block" aria-hidden="true" />

        <span className="hidden px-2 text-xs font-medium text-[#E3E1DC] sm:inline-block">
          {activeScene.label}
        </span>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume background scenes' : 'Pause background scenes'}
          className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border border-[#2D2D2D] bg-[#141414] text-[#F5F3EF] transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
        >
          {paused ? (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current text-[#F5C518]" />
          ) : (
            <Pause className="h-3.5 w-3.5" />
          )}
        </button>
      </nav>
    </>
  );
}
