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
        <Suspense fallback={<div className="h-16 bg-linear-to-r from-sky-700 via-teal-600 to-emerald-600" />}>
          <NavbarWithAuth />
        </Suspense>

        <div className="flex w-full min-w-0 flex-1 bg-linear-to-br from-sky-200 via-teal-100 to-emerald-200">
          <Suspense
            fallback={
              <aside className="hidden md:flex w-60 shrink-0 bg-linear-to-b from-slate-900 via-teal-950 to-emerald-950" />
            }
          >
            <Sidebar />
          </Suspense>
          <main className="min-w-0 flex-1 p-6 sm:p-8">{children}</main>
        </div>

        <Footer />
      </body>
    </html>
  );
}