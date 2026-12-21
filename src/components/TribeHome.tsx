'use client';

import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { PublicTribeEvent } from '@/data/tribeData';
import { trackEvent } from '@/lib/analytics';
import { ApplicationModal } from './ApplicationModal';
import { EventsSection } from './EventsSection';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { HouseRules } from './HouseRules';
import { NightBackground } from './NightBackground';
import { Partners } from './Partners';
import { PhotoSlideshow } from './PhotoSlideshow';
import { UnfilteredSection } from './UnfilteredSection';

interface TribeHomeProps {
  initialEvents: PublicTribeEvent[];
  openApplyInitially?: boolean;
}

export function TribeHome({ initialEvents, openApplyInitially = false }: TribeHomeProps) {
  const [applyOpen, setApplyOpen] = useState(openApplyInitially);
  const [prefillVibes, setPrefillVibes] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    trackEvent('page_visit');
  }, []);

  const openApply = (vibes?: string[]) => {
    setPrefillVibes(vibes);
    setApplyOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] bg-[#0A0A0A] text-[#F5F3EF]">
        <NightBackground />
        <div className="relative z-10">
          <Header onOpenApply={() => openApply()} />
          <main>
            <Hero onOpenApply={() => openApply()} />
            <PhotoSlideshow />
            <EventsSection initialEvents={initialEvents} onOpenApply={openApply} />
            <UnfilteredSection />
            <HouseRules />
            <Partners />
          </main>
          <Footer onOpenApply={() => openApply()} />
        </div>
        <ApplicationModal
          open={applyOpen}
          initialVibes={prefillVibes}
          onClose={() => setApplyOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
