'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SIDEBAR_ITEMS } from '@/config/navigation';

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-teal-900/10 bg-linear-to-b from-slate-900 via-teal-950 to-emerald-950 text-slate-200">
            <div className="px-4 py-5">
                <p className="px-3 border-b-3 pb-2 text-md font-semibold uppercase tracking-wider text-teal-400">
                    Manage Content
                </p>
                <nav className="mt-3 space-y-1">
                    {SIDEBAR_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-md font-medium transition-all ${isActive
                                    ? 'bg-linear-to-r from-sky-500/25 to-emerald-500/25 text-white border border-teal-400/30 shadow-xs'
                                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-300' : 'text-teal-400'}`} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </aside>
    );
}
