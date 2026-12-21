import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalShell } from '@/components/LegalShell';
import { BRAND } from '@/data/tribeData';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updatedLabel="Last updated: To be updated on launch">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">What we collect</h2>
        <p>
          When you apply to TRIBE, RSVP to an event, or ask to be notified about an
          Unfiltered episode, we collect only the details you submit: your name (for
          applications), age, Mumbai neighborhood, Instagram handle, your chosen contact
          method (email address and/or WhatsApp number), Friday preferences, and any
          optional referral you share.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">How we use it</h2>
        <ul className="list-disc space-y-2 pl-5 text-[#A1A09C]">
          <li>Reviewing membership applications (21+ verification).</li>
          <li>Confirming event RSVPs, managing waitlists, and sharing exact venue addresses privately with confirmed guests.</li>
          <li>Sending application confirmations, event updates, and episode drop alerts.</li>
          <li>Maintaining community safety and preventing spam or duplicate entries.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">Who can see it</h2>
        <p>
          Applicant and guest records are never publicly readable on the site. Only
          authorised TRIBE team members can access submissions through a
          password-protected admin area. We do not sell your personal information.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">Analytics</h2>
        <p>
          We record basic, cookie-free funnel events (page visits, application starts,
          step progression, and submissions) using an anonymous session ID that clears
          when you close your browser tab.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Your rights &amp; data deletion
        </h2>
        <p>
          You can request access to, correction of, or permanent deletion of your data at
          any time using our{' '}
          <Link href="/data-request" className="text-[#F5C518] underline underline-offset-4">
            data request form
          </Link>{' '}
          or by emailing{' '}
          <a href={`mailto:${BRAND.email}`} className="underline underline-offset-4">
            {BRAND.email}
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}
