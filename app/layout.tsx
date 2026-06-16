import type { Metadata } from 'next';
import { Manrope, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ModalRoot } from '@/components/modal/ModalRoot';

// next/font/google self-hosts both families at build time — zero runtime request to Google.
// cyrillic subset is required for Russian copy; display: swap prevents FOIT (Pitfall 4).

// Manrope — modern engineered grotesque. Single family for body + headings
// (weights up to 800) — replaces the old Oswald/Inter pair, removes the
// condensed all-caps "heavy" look (brand voice: engineered, premium, calm).
const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

// IBM Plex Mono — technical accent face for eyebrows, field labels and numeric
// stats (gives the engineering-grade feel). Cyrillic subset for Russian eyebrows.
const plexMono = IBM_Plex_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-plex-mono',
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Аренда строительной техники — краны, буровые установки',
  description: 'Аренда тяжёлой техники в Западной Сибири, Казахстане и Якутии.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // lang="ru" for Yandex indexing + screen readers (Pitfall 5).
  // font variables on <html>; @theme inline maps --font-manrope → font-sans/display
  // and --font-plex-mono → font-mono.
  return (
    <html lang="ru" className={`${manrope.variable} ${plexMono.variable}`} style={{ colorScheme: 'dark' }}>
      <body className="font-sans antialiased bg-[#16181D] text-[#F2F3F5]">
        <Header />
        {children}
        <Footer />
        <ModalRoot />
      </body>
    </html>
  );
}
