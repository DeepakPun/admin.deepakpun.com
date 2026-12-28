import { Suspense } from 'react';
import { auth } from '@/auth'
import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Footer } from '@/components/Footer';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { io } from 'next/cache';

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

async function NavbarWithAuth() {
  await io()
  const session = await auth()
  const isAdmin = Boolean(session?.user?.email === process.env.ADMIN_EMAIL)
  return <Navbar isAdmin={isAdmin} />
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-screen flex-col text-slate-900 antialiased">
        <Suspense
          fallback={
            <div className="h-16 border-b border-teal-300/40 bg-linear-to-r from-sky-700/85 via-teal-600/80 to-emerald-600/85 backdrop-blur-xl" />
          }
        >
          <NavbarWithAuth />
        </Suspense>
        <div className="flex flex-1 bg-linear-to-br from-sky-200 via-teal-100 to-emerald-200">
          <Sidebar />
          <main className="flex-1 p-6 sm:p-8">{children}</main>
        </div>
        <Footer />
      </body>
    </html >
  );
}
