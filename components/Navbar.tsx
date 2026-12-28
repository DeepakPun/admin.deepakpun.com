'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Menu,
    X,
    Terminal,
    LogIn,
    LogOut,
    ShieldCheck,
    Eye,
    ArrowUpRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { NAVBAR_ITEMS, SIDEBAR_ITEMS } from '@/config/navigation';
import { loginWithGitHub, logoutAdmin } from '@/actions/auth';

export function Navbar({ isAdmin }: { isAdmin: boolean }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        if (!mobileOpen) return;

        function handlePointerDown(event: PointerEvent) {
            const target = event.target;

            if (
                target instanceof Node &&
                headerRef.current &&
                !headerRef.current.contains(target)
            ) {
                setMobileOpen(false);
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [mobileOpen]);

    return (
        <header
            ref={headerRef}
            className="sticky top-0 z-40 border-b border-teal-300/40 bg-linear-to-r from-sky-700/85 via-teal-600/80 to-emerald-600/85 font-medium text-white shadow-lg shadow-teal-950/10 backdrop-blur-xl backdrop-saturate-150"
        >
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-lg">
                    <Terminal className="h-6 w-6 text-emerald-200" />
                    <span>DEEPAK.CMS</span>
                </Link>

                {/* Desktop Nav + Auth Controls */}
                <div className="hidden md:flex items-center gap-5 text-sm font-medium">
                    <nav className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1 shadow-inner backdrop-blur-md">
                        {NAVBAR_ITEMS.map((item) => {
                            const isExternal = item.href !== '/status';
                            const isActive =
                                item.href === '/status' &&
                                Boolean(pathname === '/status' || pathname?.startsWith('/status/'));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    target={isExternal ? '_blank' : '_self'}
                                    rel={isExternal ? 'noopener noreferrer' : undefined}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-medium leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/80 ${isActive
                                        ? 'bg-white text-teal-900 shadow-xs hover:bg-white hover:text-teal-900'
                                        : 'text-teal-50/85 hover:bg-white/15 hover:text-white'
                                        }`}
                                >
                                    {item.label}
                                    {isExternal && (
                                        <ArrowUpRight className="h-3.5 w-3.5 opacity-70 transition group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="h-4 w-px bg-white/25" />

                    {isAdmin ? (
                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-950/40 px-3 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Admin
                            </span>
                            <form action={logoutAdmin}>
                                <button
                                    type="submit"
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Sign Out
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-sky-950/35 px-3 py-1 text-xs font-medium text-sky-100 backdrop-blur-md">
                                <Eye className="h-3.5 w-3.5" />
                                Guest Preview
                            </span>
                            <form action={loginWithGitHub}>
                                <button
                                    type="submit"
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 shadow-xs transition-colors hover:bg-teal-50"
                                >
                                    <LogIn className="h-3.5 w-3.5" />
                                    Admin Login
                                </button>
                            </form>
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger Button */}
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={mobileOpen}
                    className="cursor-pointer rounded-lg border border-white/30 bg-white/10 p-2 text-teal-50 shadow-xs backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/80 md:hidden"
                >
                    {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            {/* Mobile Dropdown (overlays content instead of pushing it down) */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-teal-300/40 bg-teal-900 shadow-xl backdrop-blur-xl backdrop-saturate-150 md:hidden"
                    >
                        <div className="space-y-4 px-4 py-4">
                            <div className="space-y-1">
                                {/* <p className="px-2 text-base border-b-2 font-semibold uppercase tracking-wider text-teal-300">
                                    Manage Content
                                </p> */}
                                {SIDEBAR_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className="flex items-center gap-3 rounded-lg px-2 py-2 text-base font-medium text-white hover:bg-white/10"
                                        >
                                            <Icon className="h-4 w-4 text-emerald-300" />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="space-y-2 border-t border-white/15 pt-3">
                                <p className="px-2 text-base font-semibold uppercase tracking-wider text-teal-300">
                                    Links
                                </p>
                                {NAVBAR_ITEMS.map((item) => {
                                    const isExternal = item.href !== '/status';
                                    const isActive =
                                        item.href === '/status' &&
                                        Boolean(pathname === '/status' || pathname?.startsWith('/status/'));

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            target={isExternal ? '_blank' : '_self'}
                                            rel={isExternal ? 'noopener noreferrer' : undefined}
                                            aria-current={isActive ? 'page' : undefined}
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-base font-medium backdrop-blur-md transition-colors ${isActive
                                                ? 'border-emerald-300/40 bg-emerald-300/15 text-white shadow-inner'
                                                : 'border-white/10 bg-white/5 text-teal-50 hover:border-white/20 hover:bg-white/10 hover:text-white'
                                                }`}
                                        >
                                            <span>{item.label}</span>
                                            {isExternal && (
                                                <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-300/80" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>

                            {/* Mobile Auth Button */}
                            <div className="border-t border-white/15 pt-3">
                                {isAdmin ? (
                                    <form action={logoutAdmin}>
                                        <button
                                            type="submit"
                                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/15 px-3 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Sign Out (Admin)
                                        </button>
                                    </form>
                                ) : (
                                    <form action={loginWithGitHub}>
                                        <button
                                            type="submit"
                                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-50"
                                        >
                                            <LogIn className="h-4 w-4" />
                                            Admin Login via GitHub
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}