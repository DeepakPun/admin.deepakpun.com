import { Suspense } from 'react';
import {
    Activity,
    CheckCircle2,
    Database,
    ExternalLink,
    Globe,
    Radio,
    Server,
    Target,
    type LucideIcon,
} from 'lucide-react';
import { FadeIn } from '@/components/FadeIn';

interface LabsHealth {
    status: string;
    db: string;
    uptime: number;
}

interface StaticService {
    name: string;
    target: string;
    href?: string;
    linkLabel?: string;
    platform: string;
    status: string;
    isCurrent?: boolean;
    icon: LucideIcon;
}

const STATIC_SERVICES: StaticService[] = [
    {
        name: 'Admin CMS',
        target: 'https://admin.deepakpun.com',
        platform: 'Vercel (Next.js)',
        status: 'Operational',
        isCurrent: true,
        icon: Server,
    },
    {
        name: 'Tech Notes Site',
        target: 'https://notes.deepakpun.com',
        href: 'https://notes.deepakpun.com',
        linkLabel: 'Visit Page',
        platform: 'Vercel (Astro)',
        status: 'Operational',
        icon: Globe,
    },
    {
        name: 'Primary Portfolio',
        target: 'https://deepakpun.com',
        href: 'https://deepakpun.com',
        linkLabel: 'Visit Page',
        platform: 'Vercel',
        status: 'Operational',
        icon: Activity,
    },
    {
        name: 'MongoDB Atlas Cluster',
        target: 'deepak_cms',
        href: 'https://mongodb.com',
        linkLabel: 'Open Atlas',
        platform: 'AWS Cloud',
        status: 'Connected',
        icon: Database,
    },
];

function formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

async function getLabsHealth(): Promise<LabsHealth | null> {
    try {
        const res = await fetch('https://labs.deepakpun.com/health', {
            cache: 'no-store',
            signal: AbortSignal.timeout(4000),
        });

        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

async function SnipScaleFeaturedCard() {
    const health = await getLabsHealth();
    const isHealthy = health?.status?.toLowerCase() === 'healthy';

    return (
        <div className="group relative overflow-hidden rounded-xl border-2 border-teal-300/90 bg-linear-to-br from-white via-teal-50/40 to-sky-50/60 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-4">
                {/* Left: Icon & Service Info */}
                <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-600 via-teal-600 to-emerald-600 text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
                        <Target className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-semibold text-slate-900 transition-colors group-hover:text-teal-900">
                                SnipScale (DevOps Lab)
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-900/10 px-2 py-0.5 text-sm font-semibold uppercase tracking-wider text-teal-800">
                                <Radio className="h-2.5 w-2.5 text-teal-600" />
                                Live Telemetry
                            </span>
                        </div>
                        <p className="text-xs font-mono text-teal-700">
                            https://labs.deepakpun.com
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            DigitalOcean Droplet • Microservices (CI/CD)
                        </p>
                    </div>
                </div>

                {/* Right: Status Pill & Visit Link */}
                <div className="flex flex-col items-end gap-2">
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isHealthy
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                            }`}
                    >
                        <span className="relative flex h-2 w-2">
                            <span
                                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${isHealthy ? 'bg-emerald-400' : 'bg-rose-400'
                                    }`}
                            />
                            <span
                                className={`relative inline-flex h-2 w-2 rounded-full ${isHealthy ? 'bg-emerald-600' : 'bg-rose-600'
                                    }`}
                            />
                        </span>
                        {health ? (isHealthy ? 'Operational' : 'Degraded') : 'Offline'}
                    </span>

                    <a
                        href="https://labs.deepakpun.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-1 text-xs font-medium text-teal-700 transition-colors hover:border-teal-300 hover:bg-teal-100 hover:text-teal-900"
                    >
                        Visit Page
                        <ExternalLink className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                </div>
            </div>

            {/* Bottom Telemetry Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-teal-200/60 pt-3 font-mono text-xs">
                {health ? (
                    <>
                        <span className="rounded-md border border-teal-200/80 bg-white/90 px-2.5 py-1 text-slate-700">
                            status: <strong className="text-emerald-700">{health.status}</strong>
                        </span>
                        <span className="rounded-md border border-teal-200/80 bg-white/90 px-2.5 py-1 text-slate-700">
                            db: <strong className="text-emerald-700">{health.db}</strong>
                        </span>
                        <span className="rounded-md border border-teal-200/80 bg-white/90 px-2.5 py-1 text-slate-700">
                            uptime:{' '}
                            <strong className="text-teal-800">
                                {formatUptime(health.uptime)}
                            </strong>
                        </span>
                    </>
                ) : (
                    <span className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700">
                        Health endpoint unreachable
                    </span>
                )}
            </div>
        </div>
    );
}

function SnipScaleSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border-2 border-teal-200/80 bg-white/85 p-5 shadow-2xs">
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3.5">
                    <div className="h-11 w-11 rounded-lg bg-teal-100" />
                    <div className="space-y-2">
                        <div className="h-4 w-44 rounded bg-slate-200" />
                        <div className="h-3 w-36 rounded bg-teal-100" />
                        <div className="h-3 w-52 rounded bg-slate-100" />
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <div className="h-6 w-24 rounded-full bg-emerald-100" />
                    <div className="h-6 w-20 rounded-full bg-slate-100" />
                </div>
            </div>
            <div className="mt-4 flex gap-2 border-t border-teal-100 pt-3">
                <div className="h-6 w-28 rounded-md bg-slate-100" />
                <div className="h-6 w-28 rounded-md bg-slate-100" />
                <div className="h-6 w-32 rounded-md bg-slate-100" />
            </div>
        </div>
    );
}

export default function StatusPage() {
    return (
        <div className="max-w-360 mx-auto space-y-6">
            <FadeIn>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                    <div>
                        <h1 className="text-2xl font-bold">System Status</h1>
                        <p className="mt-1 text-sm text-teal-100">
                            Service health overview across your connected subdomains and database.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-950/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 border border-emerald-300/30">
                        <CheckCircle2 className="h-4 w-4" /> All Systems Operational
                    </span>
                </div>
            </FadeIn>

            <div className="grid gap-4 sm:grid-cols-2">
                {/* Featured Full-Width Card with Suspense */}
                <div className="sm:col-span-2">
                    <FadeIn delay={0.05}>
                        <Suspense fallback={<SnipScaleSkeleton />}>
                            <SnipScaleFeaturedCard />
                        </Suspense>
                    </FadeIn>
                </div>

                {/* Balanced 2x2 Grid for Standard Services */}
                {STATIC_SERVICES.map((service, idx) => {
                    const Icon = service.icon;
                    return (
                        <FadeIn key={service.name} delay={0.06 * (idx + 2)}>
                            <div className="group flex h-full items-start justify-between gap-4 rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-white hover:shadow-md">
                                <div className="flex items-start gap-3.5">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-600 to-emerald-600 text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-slate-900 transition-colors group-hover:text-teal-900">
                                            {service.name}
                                        </h2>
                                        <p className="text-xs font-mono text-teal-700">
                                            {service.target}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {service.platform}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                        <span className="relative flex h-2 w-2">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                                        </span>
                                        {service.status}
                                    </span>

                                    {service.href ? (
                                        <a
                                            href={service.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-1 text-xs font-medium text-teal-700 transition-colors hover:border-teal-300 hover:bg-teal-100 hover:text-teal-900"
                                        >
                                            {service.linkLabel}
                                            <ExternalLink className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </a>
                                    ) : service.isCurrent ? (
                                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                                            Current Page
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        </FadeIn>
                    );
                })}
            </div>
        </div>
    );
}