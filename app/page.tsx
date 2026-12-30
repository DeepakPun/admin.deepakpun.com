import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';
import { FadeIn } from '@/components/FadeIn';

export default function HomePage() {
  return (
    <div className="max-w-360 mx-auto space-y-6">
      <FadeIn>
        <div className="rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
          <h1 className="text-2xl font-bold">
            Welcome back,{' '}
            <span className="inline-block rounded-lg bg-white/15 px-2.5 py-0.5 text-teal-50 ring-1 ring-white/25 backdrop-blur-xs">
              Deepak
            </span>
          </h1>

          <p className="mt-1 text-sm text-teal-100">
            Your centralized control panel for deepakpun.com and https://deepakpun.com.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="rounded-xl border border-teal-200/80 bg-white/85 p-6 shadow-xs backdrop-blur-xs">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-600 to-emerald-600 text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Ready to manage your content
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Pick a management section to create, edit, and publish your Notes, Posts, Projects, or Resume.
              </p>

              {/* Mobile Indicator */}
              <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 md:hidden">
                <span>Open the top-right menu to begin</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>

              {/* Desktop Indicator */}
              <div className="mt-4 hidden items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 md:inline-flex">
                <ArrowLeft className="h-4 w-4" />
                <span>Select a workspace from the sidebar</span>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
