import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { notFound, redirect } from 'next/navigation';
import { ObjectId } from 'mongodb';
import {
    ArrowLeft,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    ExternalLink,
    Star,
    CheckCircle2,
    Clock,
    XCircle,
    Globe,
} from 'lucide-react';
import clientPromise from '@/lib/mongodb';
import { auth } from '@/auth';
import { NoteDocument } from '@/types/note';
import { toggleNotePublish, deleteNote } from '@/actions/notes';
import { FadeIn } from '@/components/FadeIn';
import { MarkdownContent } from '@/components/MarkdownContent';
import { resolveNoteImageSrc } from '@/lib/images';

type PreviewLang = 'en' | 'ne' | 'compare';

type NoteTranslation = {
    title?: string;
    description?: string;
    content?: string;
};

function formatDate(value: NoteDocument['pubDate']) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'No date';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function NoteArticle({
    label,
    translation,
    heroImage,
    pubDate,
    editHref,
    canEdit,
}: {
    label: string;
    translation?: NoteTranslation;
    heroImage?: string;
    pubDate: NoteDocument['pubDate'];
    editHref: string;
    canEdit: boolean;
}) {
    if (!translation?.title?.trim() && !translation?.content?.trim()) {
        return (
            <article className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center shadow-xs">
                <Globe className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-700">
                    No {label} translation yet.
                </p>
                {canEdit && (
                    <Link
                        href={editHref}
                        className="mt-2 inline-block text-xs font-medium text-teal-700 underline underline-offset-4 hover:text-teal-900"
                    >
                        Add it in the editor
                    </Link>
                )}
            </article>
        );
    }

    return (
        <article className="overflow-hidden rounded-xl border border-teal-200/80 bg-white/90 shadow-xs backdrop-blur-xs">
            {heroImage?.trim() && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={heroImage}
                    alt={translation.title ?? ''}
                    className="h-64 w-full object-cover"
                />
            )}
            <div className="p-6 sm:p-8">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
                    <Globe className="h-3 w-3" />
                    {label}
                </span>
                <h1 className="mt-4 text-3xl font-bold leading-tight text-slate-900">
                    {translation.title?.trim() || 'Untitled note'}
                </h1>
                {translation.description?.trim() && (
                    <p className="mt-3 text-lg leading-relaxed text-slate-600">
                        {translation.description}
                    </p>
                )}
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                    {formatDate(pubDate)}
                </p>
                <hr className="my-6 border-slate-200" />
                <MarkdownContent content={translation.content} />
            </div>
        </article>
    );
}

async function NotePreview({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ lang?: string }>;
}) {
    await connection();

    const [{ id }, { lang: rawLang }, session, client] = await Promise.all([
        params,
        searchParams,
        auth(),
        clientPromise,
    ]);

    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = Boolean(
        adminEmail &&
        session?.user?.email &&
        session.user.email.toLowerCase() === adminEmail.toLowerCase(),
    );

    if (!ObjectId.isValid(id)) {
        notFound();
    }

    const note = await client
        .db('deepak_cms')
        .collection<NoteDocument>('notes')
        .findOne({ _id: new ObjectId(id) });

    if (!note) {
        notFound();
    }

    // TEST ONLY: both published and draft notes are readable by anyone.
    // Restore this guard when testing is done:
    if (!note.isPublished && !isAdmin) {
        notFound();
    }

    const lang: PreviewLang =
        rawLang === 'ne' || rawLang === 'compare' ? rawLang : 'en';
    const en = note.translations.en;
    const ne = note.translations.ne;
    const hasNepali = Boolean(ne?.title?.trim());
    const liveLang = lang === 'ne' && hasNepali ? 'ne' : 'en';
    const liveUrl = `https://notes.deepakpun.com/notes/${liveLang}/${note.slug}/`;
    const editHref = `/notes/${id}/edit`;
    const heroImageSrc = resolveNoteImageSrc(note.heroImage);

    const checklist = [
        { label: 'English title', done: Boolean(en.title?.trim()) },
        { label: 'English description', done: Boolean(en.description?.trim()) },
        { label: 'English content', done: Boolean(en.content?.trim()) },
        { label: 'Nepali title', done: Boolean(ne?.title?.trim()) },
        { label: 'Nepali description', done: Boolean(ne?.description?.trim()) },
        { label: 'Nepali content', done: Boolean(ne?.content?.trim()) },
        { label: 'Hero image', done: Boolean(note.heroImage?.trim()) },
        { label: 'Tags', done: Boolean(note.tags?.length) },
        { label: 'Slug', done: Boolean(note.slug?.trim()) },
    ];
    const checklistDone = checklist.filter((item) => item.done).length;

    const langTabs: Array<{ value: PreviewLang; label: string }> = [
        { value: 'en', label: 'English' },
        { value: 'ne', label: 'Nepali' },
        { value: 'compare', label: 'Compare' },
    ];

    return (
        <div className="max-w-360 mx-auto space-y-6">
            {/* Header Banner */}
            <FadeIn>
                <div className="rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                            <Link
                                href="/notes"
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-100 transition-colors hover:text-white"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back to notes
                            </Link>
                            <h1 className="mt-3 truncate text-2xl font-bold">
                                {en.title?.trim() || 'Untitled note'}
                            </h1>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                {note.isPublished ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Published
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                        <Clock className="h-3.5 w-3.5" />
                                        Draft
                                    </span>
                                )}
                                {note.featured && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                                        Featured
                                    </span>
                                )}
                                <span className="font-mono text-xs text-teal-100">
                                    /notes/{note.slug}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {note.isPublished && (
                                <a
                                    href={liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/40 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    View live
                                </a>
                            )}
                            {isAdmin && (
                                <>
                                    <Link
                                        href={editHref}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-teal-900 shadow-xs transition-colors hover:bg-teal-50"
                                    >
                                        <Pencil className="h-4 w-4" />
                                        Edit
                                    </Link>
                                    <form
                                        action={async () => {
                                            'use server';
                                            await toggleNotePublish(id, !note.isPublished);
                                        }}
                                    >
                                        <button
                                            type="submit"
                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/40 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                                        >
                                            {note.isPublished ? (
                                                <>
                                                    <EyeOff className="h-4 w-4" />
                                                    Unpublish
                                                </>
                                            ) : (
                                                <>
                                                    <Eye className="h-4 w-4" />
                                                    Publish
                                                </>
                                            )}
                                        </button>
                                    </form>
                                    <form
                                        action={async () => {
                                            'use server';
                                            await deleteNote(id);
                                            redirect('/notes');
                                        }}
                                    >
                                        <button
                                            type="submit"
                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/40 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500/80"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </FadeIn>

            {/* Language Tabs */}
            <FadeIn delay={0.08}>
                <div className="flex flex-wrap gap-2">
                    {langTabs.map((tab) => {
                        const isActive = tab.value === lang;
                        return (
                            <Link
                                key={tab.value}
                                href={`/notes/${id}?lang=${tab.value}`}
                                className={
                                    isActive
                                        ? 'inline-flex items-center rounded-lg bg-teal-600 px-3.5 py-2 text-sm font-medium text-white'
                                        : 'inline-flex items-center rounded-lg border border-slate-300 bg-white/90 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50'
                                }
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </div>
            </FadeIn>

            <FadeIn delay={0.14}>
                <div
                    className={
                        isAdmin
                            ? 'grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'
                            : lang === 'compare'
                                ? ''
                                : 'mx-auto max-w-4xl'
                    }
                >
                    {/* Article Preview */}
                    <div
                        className={
                            lang === 'compare'
                                ? 'grid items-start gap-6 xl:grid-cols-2'
                                : 'space-y-6'
                        }
                    >
                        {(lang === 'en' || lang === 'compare') && (
                            <NoteArticle
                                label="English"
                                translation={en}
                                heroImage={heroImageSrc ?? undefined}
                                pubDate={note.pubDate}
                                editHref={editHref}
                                canEdit={isAdmin}
                            />
                        )}
                        {(lang === 'ne' || lang === 'compare') && (
                            <NoteArticle
                                label="Nepali"
                                translation={ne}
                                heroImage={heroImageSrc ?? undefined}
                                pubDate={note.pubDate}
                                editHref={editHref}
                                canEdit={isAdmin}
                            />
                        )}
                    </div>

                    {/* Metadata Rail, admin only */}
                    {isAdmin && (
                        <aside className="rounded-xl border border-teal-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xs">
                            <h2 className="text-base font-semibold text-slate-900">
                                Details
                            </h2>

                            <dl className="mt-4 space-y-4 text-sm">
                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Status
                                    </dt>
                                    <dd className="mt-1 text-slate-900">
                                        {note.isPublished ? 'Published' : 'Draft'}
                                        {note.featured ? ' · Featured' : ''}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Slug
                                    </dt>
                                    <dd className="mt-1 break-all font-mono text-xs text-slate-900">
                                        /notes/{note.slug}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Publish date
                                    </dt>
                                    <dd className="mt-1 text-slate-900">
                                        {formatDate(note.pubDate)}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Hero image
                                    </dt>
                                    <dd className="mt-1 break-all font-mono text-xs text-slate-900">
                                        {note.heroImage?.trim() || 'None'}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Tags
                                    </dt>
                                    <dd className="mt-1">
                                        {note.tags?.length ? (
                                            <span className="flex flex-wrap gap-1.5">
                                                {note.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </span>
                                        ) : (
                                            <span className="text-slate-500">None</span>
                                        )}
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-6 border-t border-slate-200 pt-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-slate-900">
                                        Completeness
                                    </h3>
                                    <span className="text-sm font-medium text-slate-500">
                                        {checklistDone} / {checklist.length}
                                    </span>
                                </div>
                                <ul className="mt-3 space-y-2 text-sm">
                                    {checklist.map((item) => (
                                        <li
                                            key={item.label}
                                            className="flex items-center gap-2"
                                        >
                                            {item.done ? (
                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                            ) : (
                                                <XCircle className="h-4 w-4 shrink-0 text-slate-300" />
                                            )}
                                            <span
                                                className={
                                                    item.done
                                                        ? 'text-slate-700'
                                                        : 'text-slate-400'
                                                }
                                            >
                                                {item.label}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </aside>
                    )}
                </div>
            </FadeIn>
        </div>
    );
}

function NotePreviewFallback() {
    return (
        <div className="max-w-360 mx-auto space-y-6">
            <div className="rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-100">
                    <ArrowLeft className="h-4 w-4" />
                    Back to notes
                </p>
                <h1 className="mt-3 text-2xl font-bold">Loading preview...</h1>
                <div className="mt-4 h-6 w-40 animate-pulse rounded-full bg-white/20" />
            </div>

            <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="h-9 w-24 animate-pulse rounded-lg border border-slate-200 bg-white/80"
                    />
                ))}
            </div>

            <div className="mx-auto max-w-4xl rounded-xl border border-teal-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8">
                <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
                <div className="mt-4 h-9 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-slate-100" />
                <hr className="my-6 border-slate-200" />
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((item) => (
                        <div
                            key={item}
                            className="h-4 animate-pulse rounded bg-slate-100"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function NotePreviewPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ lang?: string }>;
}) {
    return (
        <Suspense fallback={<NotePreviewFallback />}>
            <NotePreview params={params} searchParams={searchParams} />
        </Suspense>
    );
}