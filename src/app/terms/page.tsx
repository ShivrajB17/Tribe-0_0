import type { Metadata } from 'next';
import { LegalShell } from '@/components/LegalShell';

export const metadata: Metadata = {
  title: 'Terms & Entry Age',
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms & Entry Age" updatedLabel="Last updated: To be updated on launch">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          21+ applications and venue entry age
        </h2>
        <p>
          You must be at least 21 years old to apply to TRIBE. Individual events may set a
          higher entry age (for example 25+) based on venue policy and applicable
          Maharashtra alcohol licensing rules. Every event lists its entry age clearly, and
          venue security requires valid government-issued photo ID.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          RSVP, waitlist &amp; venue addresses
        </h2>
        <p>
          Submitting an application or joining a waitlist does not guarantee entry. When
          event capacity is reached, new RSVPs are placed on the waitlist. Exact venue
          addresses are disclosed only to confirmed guests and should not be forwarded
          publicly.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Right to refuse entry
        </h2>
        <p>
          TRIBE and our host venues reserve the right to refuse entry or ask anyone to
          leave if they violate the Code of Conduct, appear intoxicated before entry,
          fail ID verification, or make other guests or staff unsafe.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Photography &amp; filming
        </h2>
        <p>
          If an event is being filmed (such as a TRIBE Unfiltered taping), you will be
          informed before confirming. Opt-out seating or camera-free areas are communicated
          for each live taping.
        </p>
      </section>
    </LegalShell>
  );
}
