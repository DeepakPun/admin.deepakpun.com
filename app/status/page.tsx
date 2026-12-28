import { Activity, CheckCircle2, Database, Globe, Server } from 'lucide-react';
import { FadeIn } from '@/components/FadeIn';

const SERVICES = [
    {
        name: 'Admin CMS',
        target: 'https://admin.deepakpun.com',
        platform: 'Vercel (Next.js)',
        status: 'Operational',
        icon: Server,
    },
    {
        name: 'Tech Notes Site',
        target: 'https://notes.deepakpun.com',
        platform: 'Vercel (Astro)',
        status: 'Operational',
        icon: Globe,
    },
    {
        name: 'Primary Portfolio',
        target: 'https://deepakpun.com',
        platform: 'Vercel',
        status: 'Operational',
        icon: Activity,
    },
    {
        name: 'MongoDB Atlas Cluster',
        target: 'deepak_cms',
        platform: 'AWS Cloud',
        status: 'Connected',
        icon: Database,
    },
];

export default function StatusPage() {
    return (
        <div className="max-w-360 space-y-6">
            <FadeIn>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                    <div>
                        <h1 className="text-2xl font-bold">System Status</h1>
                        <p className="mt-1 text-sm text-teal-100">
                            Service health overview across your connected subdomains and database.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-950/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 border border-emerald-300/30">
                        <CheckCircle2 className="h-4 w-4" />
                        All Systems Operational
                    </span>
                </div>
            </FadeIn>

            <div className="grid gap-4 sm:grid-cols-2">
                {SERVICES.map((service, idx) => {
                    const Icon = service.icon;
                    return (
                        <FadeIn key={service.name} delay={0.06 * (idx + 1)}>
                            <div className="flex items-start justify-between rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs">
                                <div className="flex items-start gap-3.5">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-600 to-emerald-600 text-white shadow-2xs">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-slate-900">{service.name}</h2>
                                        <p className="text-xs font-mono text-teal-700">{service.target}</p>
                                        <p className="mt-1 text-xs text-slate-500">{service.platform}</p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                    {service.status}
                                </span>
                            </div>
                        </FadeIn>
                    );
                })}
            </div>
        </div>
    );
}
