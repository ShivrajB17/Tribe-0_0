import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Footer } from './Footer';
import { Header } from './Header';

interface LegalShellProps {
  title: string;
  updatedLabel: string;
  children: ReactNode;
}

export function LegalShell({ title, updatedLabel, children }: LegalShellProps) {
  return (
    <div className="min-h-[100dvh] bg-[#0A0A0A] text-[#F5F3EF]">
      <Header />
      <main className="mx-auto max-w-[760px] px-5 pt-32 pb-24 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[#A1A09C] hover:text-[#F5F3EF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to TRIBE
        </Link>

        <h1 className="font-display mt-5 text-[clamp(2.25rem,5vw,3.5rem)] font-bold text-[#F5F3EF]">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#A1A09C]">{updatedLabel}</p>

        <div className="mt-10 space-y-8 border-t border-[#242424] pt-8 text-base leading-relaxed text-[#D6D4CF]">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
