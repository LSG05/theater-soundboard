import type {Metadata, Viewport} from 'next';
import {Inter} from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({subsets: ['latin']});

export const metadata: Metadata = {
  title: 'Theater Soundboard',
  description: 'A web-based theater soundboard application',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} h-screen w-full overflow-hidden select-none touch-manipulation bg-[#09090b] text-zinc-50 antialiased`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
