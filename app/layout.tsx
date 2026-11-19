import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import SmoothScroll from '@/src/components/SmoothScroll';
import StatusBar from '@/src/components/StatusBar/StatusBar';
import './globals.css';

const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});

const description =
  'Senior mobile engineer at Henri. Software for American Airlines, the Federal Reserve Bank of St. Louis, TaxAct, Consumer Direct and Bilfinger Westcon.';

export const metadata: Metadata = {
  title: 'Collin Willis, senior mobile engineer',
  description,
  openGraph: {
    title: 'Collin Willis, senior mobile engineer',
    description,
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#2b3af2',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable}>
      <body>
        <SmoothScroll>
          <StatusBar />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
