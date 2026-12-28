import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { FadeIn } from '@/components/FadeIn';

export default function NotFound() {
    return (
        <div className="flex h-full min-h-[60vh] items-center justify-center">
            <FadeIn className="w-full max-w-md rounded-2xl border border-teal-200/80 bg-white/85 p-8 text-center shadow-md backdrop-blur-xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-linear-to-br from-sky-600 via-teal-600 to-emerald-600 text-white shadow-sm">
                    <FileQuestion className="h-7 w-7" />
                </div>

                <p className="mt-5 text-xs font-bold uppercase tracking-widest text-teal-700">
                    In Progress
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                    Module Under Construction
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    This section hasn&apos;t been wired up yet. Check back soon or head back to the main dashboard.
                </p>

                <div className="mt-6 flex justify-center">
                    <Link
                        href="/"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-opacity hover:opacity-95"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </div>
            </FadeIn>
        </div>
    );
}
