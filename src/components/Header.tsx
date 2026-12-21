'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BRAND } from '@/data/tribeData';
import { NativeDialog } from './NativeDialog';

interface HeaderProps {
  onOpenApply?: () => void;
}

const NAV_LINKS = [
  { label: 'Events', href: '/#events' },
  { label: 'Unfiltered', href: '/#unfiltered' },
  { label: 'Rules', href: '/#rules' },
  { label: 'Partners', href: '/#partners' },
];

export function Header({ onOpenApply }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.max(0, Math.min(1, y / max)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'border-b border-[#242424] bg-[#0A0A0A]/92 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-[#0A0A0A]/80 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center font-display text-2xl font-bold tracking-[-0.04em] text-[#F5F3EF]"
          >
            {BRAND.name}
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#D6D4CF] transition-colors hover:text-[#F5F3EF]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenApply ? (
              <button
                type="button"
                onClick={onOpenApply}
                className="hidden min-h-[44px] items-center justify-center rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF] sm:inline-flex"
              >
                Apply
              </button>
            ) : (
              <Link
                href="/?apply=1"
                className="hidden min-h-[44px] items-center justify-center rounded-full bg-[#F5C518] px-5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF] sm:inline-flex"
              >
                Apply
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#2A2A2A] bg-[#141414]/90 text-[#F5F3EF] md:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
        <div className="pointer-events-none h-[2px] w-full bg-transparent" aria-hidden="true">
          <div
            className="h-full origin-left bg-[#F5C518]"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      <NativeDialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        ariaLabel="Mobile navigation"
        variant="fullscreen"
      >
        <div
          data-dialog-panel
          className="flex h-[100dvh] w-full flex-col justify-between bg-[#0A0A0A] px-6 py-5"
        >
          <div className="flex items-center justify-between border-b border-[#242424] pb-4">
            <span className="font-display text-2xl font-bold tracking-[-0.04em] text-[#F5F3EF]">
              {BRAND.name}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              autoFocus
              aria-label="Close menu"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#242424] bg-[#141414] text-[#F5F3EF]"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          <nav aria-label="Mobile" className="my-auto flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[60px] items-center border-b border-[#242424] font-display text-4xl font-bold text-[#F5F3EF]"
              >
                {link.label}
              </Link>
            ))}

            {onOpenApply ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenApply();
                }}
                className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#F5C518] px-6 text-base font-semibold text-[#0A0A0A]"
              >
                Apply for membership (21+)
              </button>
            ) : (
              <Link
                href="/?apply=1"
                onClick={() => setMenuOpen(false)}
                className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#F5C518] px-6 text-base font-semibold text-[#0A0A0A]"
              >
                Apply for membership (21+)
              </Link>
            )}
          </nav>

          <div className="flex items-center justify-between border-t border-[#242424] pt-4 text-sm text-[#A1A09C]">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center hover:text-[#F5F3EF]"
            >
              {BRAND.handle}
            </a>
            <span>Mumbai, 21+</span>
          </div>
        </div>
      </NativeDialog>
    </>
  );
}
