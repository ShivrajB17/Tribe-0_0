import { BRAND, PARTNER_VENUES } from '@/data/tribeData';

export function Partners() {
  return (
    <section
      id="partners"
      className="scroll-mt-[72px] border-b border-[#F5F3EF]/10 bg-[#0A0A0A]/30 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[clamp(1.85rem,4vw,3rem)] font-bold text-[#F5F3EF]">
              Venue partners
            </h2>
            <p className="mt-2 max-w-[50ch] text-sm text-[#A1A09C]">
              Only confirmed partnerships are listed here.
            </p>
          </div>
          <a
            href={`mailto:${BRAND.email}?subject=TRIBE%20Venue%20Partnership`}
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#F5F3EF] underline underline-offset-4 hover:text-[#F5C518]"
          >
            Host a TRIBE night
          </a>
        </div>

        {PARTNER_VENUES.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#2D2D2D]/80 bg-[#141414]/82 p-8 backdrop-blur-sm sm:p-10">
            <p className="font-display text-2xl font-bold text-[#F5F3EF]">
              To be announced
            </p>
            <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#A1A09C]">
              Upcoming confirmed Mumbai venues will be published here once dates are
              finalized. Interested in collaborating? Reach out at{' '}
              <a
                href={`mailto:${BRAND.email}`}
                className="text-[#F5F3EF] underline underline-offset-4"
              >
                {BRAND.email}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_VENUES.map((partner) => (
              <div
                key={partner.name}
                className="rounded-xl border border-[#242424] bg-[#141414] p-6"
              >
                <p className="font-display text-xl font-bold text-[#F5F3EF]">
                  {partner.name}
                </p>
                <p className="mt-1 text-sm text-[#A1A09C]">
                  {partner.handle} &middot; {partner.neighborhood}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
