import { ArrowLeft, ArrowUpRight, Compass, Plus } from 'lucide-react';
import { FadeIn } from '@/components/FadeIn';
import { PageHeader } from '@/components/PageHeader';

export default function HomePage() {
  return (
    <div className="max-w-360 mx-auto space-y-6">
      <FadeIn>
        <PageHeader
          title="Dashboard"
          description="Manage your content, notes, and resume from one place."
          variant="sky"
          action={{ href: '/notes/new', label: 'New Note', icon: Plus }}
        />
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
                Pick a management section to create, edit, and publish your Notes.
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
