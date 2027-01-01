import type { Metadata } from 'next';
import { Instrument_Serif, Inter } from 'next/font/google';
import './globals.css';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://creova-gif.github.io/rillstone-labs';
const BASE = process.env.SITE_BASE_PATH ?? '';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}${BASE}`),
  title: {
    default: 'Rillstone Labs — The operating system for agriculture',
    template: '%s — Rillstone Labs',
  },
  description:
    'Rillstone Labs records the harvest, verifies the lot, and settles the payment — offline-first field tools, EUDR-ready traceability, and transparent mobile-money settlements for East African farmers and cooperatives.',
  openGraph: {
    siteName: 'Rillstone Labs',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <body>
        <SiteNav />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
