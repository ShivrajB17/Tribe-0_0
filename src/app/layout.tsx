import type { Metadata, Viewport } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return 'https://tribeyours.com';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return 'https://tribeyours.com';
  }
}

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'TRIBE — Mumbai Social Community',
    template: '%s — TRIBE Mumbai',
  },
  description:
    'The experience is only as good as the people in the room. Curated social sports, intimate music rooms, and unscripted nights in Mumbai. 21+ only.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'TRIBE',
    title: 'TRIBE — Mumbai Social Community',
    description:
      'Curated social sports, intimate music rooms, and unscripted nights in Mumbai. Apply for access (21+).',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TRIBE — Mumbai Social Community',
    description:
      'The experience is only as good as the people in the room. Curated gatherings in Mumbai. 21+ only.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable} dark`}>
      <body className="bg-[#0A0A0A] text-[#F5F3EF] antialiased selection:bg-[#F5C518] selection:text-[#0A0A0A]">
        <a
          href="#events"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-[#F5C518] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0A0A0A]"
        >
          Skip to events
        </a>
        {children}
      </body>
    </html>
  );
}
