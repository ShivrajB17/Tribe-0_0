import type { Metadata } from 'next';
import { LegalShell } from '@/components/LegalShell';
import { BRAND } from '@/data/tribeData';

export const metadata: Metadata = {
  title: 'Code of Conduct',
};

export default function ConductPage() {
  return (
    <LegalShell title="Code of Conduct" updatedLabel="Last updated: To be updated on launch">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">Consent first</h2>
        <p>
          Respect personal boundaries immediately. No means no — in conversation, on the
          dancefloor, and in follow-ups after an event. Persistent unwanted attention will
          result in removal from the community.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Respect staff, hosts, and venues
        </h2>
        <p>
          Treat bartenders, servers, court staff, security, and venue teams with decency.
          Follow venue safety instructions, age checks, and closing times without
          argument.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Protect people&rsquo;s privacy
        </h2>
        <p>
          Do not post exact addresses of private events publicly. Ask before filming or
          posting close-up photos or videos of other guests.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#F5F3EF]">
          Zero tolerance for harassment
        </h2>
        <p>
          Harassment, discrimination, intimidation, or aggressive behaviour is not
          tolerated. Speak to any TRIBE host on site or email{' '}
          <a href={`mailto:${BRAND.email}`} className="text-[#F5C518] underline underline-offset-4">
            {BRAND.email}
          </a>{' '}
          to report an incident confidentially.
        </p>
      </section>
    </LegalShell>
  );
}
