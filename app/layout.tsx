import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import SmoothScroll from '@/src/components/SmoothScroll';
import Island from '@/src/components/Island/Island';
import './globals.css';

const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});

const title = 'Collin Willis';
const description = 'Full-stack engineer building software for phones, browsers and desktops.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website' },
};

export const viewport: Viewport = {
  themeColor: '#2a6ae6',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable}>
      <body>
        <SmoothScroll>
          <Island />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
