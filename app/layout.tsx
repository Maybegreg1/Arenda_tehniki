import type { Metadata } from 'next';
import { Inter, Oswald } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ModalRoot } from '@/components/modal/ModalRoot';

// next/font/google self-hosts both families at build time — zero runtime request to Google.
// cyrillic subset is required for Russian copy; display: swap prevents FOIT (Pitfall 4).
const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

// Oswald — condensed industrial grotesque used for display headings + numeric readouts.
// Full Cyrillic support; evokes construction/equipment signage (brand voice: engineered, heavy).
const oswald = Oswald({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-oswald',
  weight: ['500', '600', '700'],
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
  // inter.variable on <html> exposes --font-inter; @theme inline maps it to font-sans.
  return (
    <html lang="ru" className={`${inter.variable} ${oswald.variable}`} style={{ colorScheme: 'dark' }}>
      <body className="font-sans antialiased bg-[#16181D] text-[#F2F3F5]">
        <Header />
        {children}
        <Footer />
        <ModalRoot />
      </body>
    </html>
  );
}
