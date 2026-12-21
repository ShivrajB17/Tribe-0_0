'use client';

import { useState } from 'react';
import { HOUSE_RULES } from '@/data/tribeData';

export function HouseRules() {
  const [spot, setSpot] = useState<{ index: number; x: number; y: number } | null>(null);

  return (
    <section
      id="rules"
      className="scroll-mt-[72px] border-b border-[#F5F3EF]/10 bg-[#0A0A0A]/30 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="max-w-[56ch]">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold text-[#F5F3EF]">
            House rules
          </h2>
          <p className="mt-3 text-base text-[#A1A09C]">
            Three plain standards every guest agrees to before walking in.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOUSE_RULES.map((rule, index) => {
            const isHovered = spot?.index === index;
            return (
              <article
                key={rule.title}
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setSpot({
                    index,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onPointerLeave={() => setSpot(null)}
                style={
                  isHovered && spot
                    ? {
                        backgroundImage: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, rgba(245, 243, 239, 0.08), transparent 70%)`,
                      }
                    : undefined
                }
                className="rounded-xl border border-[#2D2D2D]/80 bg-[#141414]/82 p-7 backdrop-blur-sm transition-colors duration-200 hover:border-[#4A4A4A]"
              >
                <h3 className="font-display text-2xl font-bold text-[#F5F3EF]">
                  {rule.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A09C]">
                  {rule.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
