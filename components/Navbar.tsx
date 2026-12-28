'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X, Terminal } from 'lucide-react';
import { NAVBAR_ITEMS, SIDEBAR_ITEMS } from '@/config/navigation';
import { AnimatePresence, motion } from 'motion/react';

export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();
    const headerRef = useRef<HTMLElement>(null);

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
            className="sticky top-0 z-40 bg-linear-to-r from-sky-700 via-teal-600 to-emerald-600 text-white shadow-md"
        >
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-lg">
                    <Terminal className="h-6 w-6 text-emerald-200" />
                    <span>DEEPAK.CMS</span>
                </Link>

                {/* Desktop Nav Items */}
                <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/10 p-1 shadow-inner backdrop-blur-sm">
                    {NAVBAR_ITEMS.map((item) => {
                        const isExternal = item.href !== '/status';
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                target={isExternal ? '_blank' : '_self'}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                aria-current={isActive ? 'page' : undefined}
                                className={`group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-md font-medium leading-none transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/80 ${isActive
                                    ? 'bg-white text-teal-900 shadow-sm'
                                    : 'text-teal-50/80 hover:bg-white/15 hover:text-white'
                                    }`}
                            >
                                <span>{item.label}</span>
                                {isExternal && (
                                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Mobile Hamburger Button */}
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={mobileOpen}
                    className="md:hidden border cursor-pointer border-white-500/80 rounded-lg p-2 text-teal-50 hover:bg-white/10 focus:outline-none"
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
                        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain md:hidden border-t border-white/15 bg-teal-800 shadow-xl"
                    >
                        <div className="px-4 py-4 space-y-4">
                            <div className="space-y-1">
                                <p className="px-2 border-b-2 pb-1 text-md font-semibold uppercase tracking-wider text-teal-300">
                                    Manage Content
                                </p>
                                {SIDEBAR_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className="flex items-center gap-3 rounded-lg px-2 py-2 text-md font-medium text-white hover:bg-white/10"
                                        >
                                            <Icon className="h-4 w-4 text-emerald-300" />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </div>

                            <div className="border-t border-white/15 pt-3 space-y-2">
                                <p className="px-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
                                    Links
                                </p>
                                {NAVBAR_ITEMS.map((item) => {
                                    const isExternal = item.href !== '/status';
                                    const isActive = pathname === item.href;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            target={isExternal ? '_blank' : '_self'}
                                            rel={isExternal ? 'noopener noreferrer' : undefined}
                                            aria-current={isActive ? 'page' : undefined}
                                            onClick={() => setMobileOpen(false)}
                                            className={`group flex items-center justify-between rounded-xl border px-3 py-2.5 text-md font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/80 ${isActive
                                                ? 'border-white bg-white text-teal-900 shadow-sm'
                                                : 'border-white/10 bg-white/5 text-teal-50/90 hover:border-white/20 hover:bg-white/10 hover:text-white'
                                                }`}
                                        >
                                            <span>{item.label}</span>
                                            {isExternal && (
                                                <ArrowUpRight className="h-4 w-4 opacity-60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}