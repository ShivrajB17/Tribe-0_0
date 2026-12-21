import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BRAND } from '@/data/tribeData';

interface FooterProps {
  onOpenApply?: () => void;
}

export function Footer({ onOpenApply }: FooterProps) {
  return (
    <footer id="closing" className="min-h-[60dvh] bg-[#0A0A0A]/50 pt-20 pb-12">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 border-b border-[#242424] pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-bold tracking-[-0.04em] text-[#F5F3EF]">
              {BRAND.name}
            </p>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#A1A09C]">
              A 21+ social community in Mumbai. Exact venue details are shared privately
              with confirmed guests.
            </p>
            {onOpenApply ? (
              <button
                type="button"
                onClick={onOpenApply}
                className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF]"
              >
                Apply for membership
              </button>
            ) : (
              <Link
                href="/?apply=1"
                className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5C518] px-6 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F3EF]"
              >
                Apply for membership
              </Link>
            )}
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium text-[#A1A09C]">Explore</p>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <Link href="/#events" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Events
                </Link>
              </li>
              <li>
                <Link href="/#unfiltered" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Unfiltered
                </Link>
              </li>
              <li>
                <Link href="/#rules" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  House rules
                </Link>
              </li>
              <li>
                <Link href="/admin" className="inline-flex min-h-[40px] items-center text-[#A1A09C] hover:text-[#F5F3EF]">
                  Team login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium text-[#A1A09C]">Privacy &amp; safety</p>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <Link href="/privacy" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Terms &amp; entry age
                </Link>
              </li>
              <li>
                <Link href="/conduct" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Code of conduct
                </Link>
              </li>
              <li>
                <Link href="/data-request" className="inline-flex min-h-[40px] items-center text-[#D6D4CF] hover:text-[#F5F3EF]">
                  Request data deletion
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs font-medium text-[#A1A09C]">Connect</p>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 text-[#D6D4CF] hover:text-[#F5F3EF]"
                >
                  Instagram
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A09C]" />
                </a>
              </li>
              <li>
                <a
                  href={BRAND.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 text-[#D6D4CF] hover:text-[#F5F3EF]"
                >
                  YouTube
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A09C]" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#A1A09C] sm:flex-row">
          <span>&copy; {BRAND.name}. Mumbai.</span>
          <span>21+ community &middot; {BRAND.handle}</span>
        </div>
      </div>
    </footer>
  );
}
