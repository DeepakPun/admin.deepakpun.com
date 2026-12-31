import Link from 'next/link';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type PageHeaderVariant = 'teal' | 'sky' | 'slate';

type PageHeaderProps = {
    title: string;
    eyebrow?: string;
    description?: ReactNode;
    action?: {
        href: string;
        label: string;
        icon?: LucideIcon;
    };
    variant?: PageHeaderVariant;
    className?: string;
};

const variantClasses: Record<PageHeaderVariant, string> = {
    teal: 'from-slate-900 via-teal-800 to-emerald-700 shadow-teal-950/20',
    sky: 'from-slate-900 via-sky-800 to-teal-700 shadow-sky-950/20',
    slate: 'from-slate-950 via-slate-800 to-slate-700 shadow-slate-950/20',
};

const actionTextClasses: Record<PageHeaderVariant, string> = {
    teal: 'text-teal-900 hover:bg-teal-50',
    sky: 'text-sky-900 hover:bg-sky-50',
    slate: 'text-slate-900 hover:bg-slate-100',
};

export function PageHeader({
    title,
    eyebrow,
    description,
    action,
    variant = 'teal',
    className = '',
}: PageHeaderProps) {
    const ActionIcon = action?.icon;

    return (
        <header
            className={`relative flex w-full min-w-0 max-w-full flex-wrap items-start justify-between gap-3 overflow-hidden rounded-2xl bg-linear-to-r p-4 text-white shadow-lg ring-1 ring-white/10 sm:flex-nowrap sm:items-center sm:gap-4 sm:p-6 ${variantClasses[variant]} ${className}`}
        >
            <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-white/5 blur-3xl" />

            <div className="relative z-10 min-w-0 flex-1">
                {eyebrow && (
                    <p className="text- font-semibold tracking-[0.18em] text-teal-200/90 uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1
                    className={`${eyebrow ? 'mt-1 ' : ''}text-lg font-bold tracking-tight sm:text-2xl`}
                >
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 text- leading-snug text-teal-100/90 sm:text-sm [&_a]:font-medium [&_a]:break-all [&_a]:text-white [&_a]:underline [&_a]:decoration-teal-300/50 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:decoration-white">
                        {description}
                    </p>
                )}
            </div>

            {action && (
                <Link
                    href={action.href}
                    className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold shadow-sm ring-1 ring-black/5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-4 sm:py-2.5 ${actionTextClasses[variant]}`}
                >
                    {ActionIcon && <ActionIcon className="h-4 w-4" />}
                    {action.label}
                </Link>
            )}
        </header>
    );
}