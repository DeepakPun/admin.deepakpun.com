import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Footer } from '@/components/Footer';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'

export const metadata: Metadata = {
  title: 'DEEPAK.CMS',
  description: 'Personal content management system',
  robots: 'noindex, nofollow',
};

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col text-slate-900 antialiased">
        <Navbar />
        <div className="flex flex-1 bg-linear-to-br from-sky-200 via-teal-100 to-emerald-200">
          <Sidebar />
          <main className="flex-1 p-6 sm:p-8">{children}</main>
        </div>
        <Footer />
      </body>
    </html >
  );
}
