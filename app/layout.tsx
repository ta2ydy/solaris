import type { Metadata, Viewport } from 'next';
import { Cinzel, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ashen Spirit: Eastern Blade — 3D Action RPG',
  description:
    'A Dark Eastern Fantasy 3D Action RPG prototype with PC and Mobile touch controls, procedural 3D world, dynamic torch lighting, and Spirit Stone combat.',
  openGraph: {
    title: 'Ashen Spirit: Eastern Blade — 3D Action RPG',
    description:
      'A Dark Eastern Fantasy 3D Action RPG prototype with PC and Mobile touch controls, procedural 3D world, dynamic torch lighting, and Spirit Stone combat.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ashen Spirit: Eastern Blade — 3D Action RPG',
    description:
      'A Dark Eastern Fantasy 3D Action RPG prototype with PC and Mobile touch controls, procedural 3D world, dynamic torch lighting, and Spirit Stone combat.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${jakarta.variable} dark`}>
      <body
        suppressHydrationWarning
        className="bg-[#07090f] text-slate-100 font-sans antialiased overflow-hidden select-none"
      >
        {children}
      </body>
    </html>
  );
}
