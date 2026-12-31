import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import type { Filter } from 'mongodb';
import {
    Plus,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    FileText,
    Globe,
    Star,
    CheckCircle2,
    Clock,
    ChevronLeft,
    ChevronRight,
    BookOpen,
} from 'lucide-react';
import clientPromise from '@/lib/mongodb';
import { auth } from '@/auth';
import { NoteDocument } from '@/types/note';
import { toggleNotePublish, deleteNote } from '@/actions/notes';
import { FadeIn } from '@/components/FadeIn';

const PAGE_SIZE = 4;

type StatusFilter = 'all' | 'published' | 'draft' | 'featured' | 'bilingual';

type NotesSearchParams = {
    page?: string;
    status?: string;
    q?: string;
};

type NoteListItem = {
    _id: NoteDocument['_id'];
    slug: string;
    pubDate: NoteDocument['pubDate'];
    featured?: boolean;
    isPublished: boolean;
    translations: {
        en: { title: string };
        ne?: { title?: string };
    };
};

type NoteMetrics = {
    total: number;
    published: number;
    featured: number;
    bilingual: number;
};

const statusLabels: Record<StatusFilter, string> = {
    all: 'All Notes',
    published: 'Published Notes',
    draft: 'Draft Notes',
    featured: 'Featured Notes',
    bilingual: 'Bilingual Notes',
};

function getPageNumbers(
    currentPage: number,
    totalPages: number,
): Array<number | 'ellipsis'> {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
        return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
    }
    if (currentPage >= totalPages - 3) {
        return [
            1,
            'ellipsis',
            totalPages - 4,
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }
    return [
        1,
        'ellipsis',
        currentPage - 1,
        currentPage,
        currentPage + 1,
        'ellipsis',
        totalPages,
    ];
}

async function NotesConsole({
    searchParams,
}: {
    searchParams: Promise<NotesSearchParams>;
}) {
    await connection();
    const params = await searchParams;
    const [session, client] = await Promise.all([auth(), clientPromise]);

    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = Boolean(
        adminEmail &&
        session?.user?.email &&
        session.user.email.toLowerCase() === adminEmail.toLowerCase(),
    );

    const allowedStatuses: StatusFilter[] = isAdmin
        ? ['published', 'draft', 'featured', 'bilingual']
        : ['published', 'featured', 'bilingual'];

    const status: StatusFilter = allowedStatuses.includes(
        params.status as StatusFilter,
    )
        ? (params.status as StatusFilter)
        : 'all';

    const query = (params.q ?? '').trim().slice(0, 100);
    const parsedPage = Number.parseInt(params.page ?? '1', 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    function buildNotesHref({
        status: nextStatus = status,
        page: nextPage = 1,
        q: nextQuery = query,
    }: {
        status?: StatusFilter;
        page?: number;
        q?: string;
    } = {}) {
        const search = new URLSearchParams();
        if (nextStatus !== 'all') search.set('status', nextStatus);
        if (nextQuery) search.set('q', nextQuery);
        if (nextPage > 1) search.set('page', String(nextPage));
        const queryString = search.toString();
        return queryString ? `/notes?${queryString}` : '/notes';
    }

    const filter: Record<string, unknown> = {};

    if (!isAdmin) {
        filter.isPublished = true;
    } else if (status === 'published') {
        filter.isPublished = true;
    } else if (status === 'draft') {
        filter.isPublished = false;
    }

    if (status === 'featured') {
        filter.featured = true;
    }

    if (status === 'bilingual') {
        filter['translations.ne.title'] = { $exists: true, $nin: [null, ''] };
    }

    if (query) {
        const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = { $regex: escaped, $options: 'i' };
        filter.$or = [
            { 'translations.en.title': regex },
            { slug: regex },
            { tags: regex },
        ];
    }

    const collection = client.db('deepak_cms').collection<NoteDocument>('notes');
    const mongoFilter = filter as Filter<NoteDocument>;
    const metricsMatch = isAdmin ? {} : { isPublished: true };

    const [notes, filteredTotal, metricsResult] = await Promise.all([
        collection
            .aggregate<NoteListItem>([
                { $match: mongoFilter as Record<string, unknown> },
                {
                    $addFields: {
                        featuredRank: { $cond: ['$featured', 1, 0] },
                    },
                },
                { $sort: { featuredRank: -1, pubDate: -1, _id: -1 } },
                { $skip: (page - 1) * PAGE_SIZE },
                { $limit: PAGE_SIZE },
                {
                    $project: {
                        slug: 1,
                        pubDate: 1,
                        featured: 1,
                        isPublished: 1,
                        'translations.en.title': 1,
                        'translations.ne.title': 1,
                    },
                },
            ])
            .toArray(),
        collection.countDocuments(mongoFilter),
        collection
            .aggregate<NoteMetrics>([
                { $match: metricsMatch },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        published: { $sum: { $cond: ['$isPublished', 1, 0] } },
                        featured: { $sum: { $cond: ['$featured', 1, 0] } },
                        bilingual: {
                            $sum: {
                                $cond: [
                                    {
                                        $gt: [
                                            {
                                                $strLenCP: {
                                                    $ifNull: ['$translations.ne.title', ''],
                                                },
                                            },
                                            0,
                                        ],
                                    },
                                    1,
                                    0,
                                ],
                            },
                        },
                    },
                },
            ])
            .toArray(),
    ]);

    const metrics: NoteMetrics = metricsResult[0] ?? {
        total: 0,
        published: 0,
        featured: 0,
        bilingual: 0,
    };
    const draftCount = isAdmin ? metrics.total - metrics.published : 0;
    const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));

    if (page > totalPages) {
        redirect(buildNotesHref({ page: totalPages }));
    }

    const showingFrom = filteredTotal === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const showingTo = Math.min(page * PAGE_SIZE, filteredTotal);

    const tabs: Array<{ value: StatusFilter; label: string; count: number }> = [
        { value: 'all', label: 'All', count: metrics.total },
        { value: 'published', label: 'Published', count: metrics.published },
        ...(isAdmin
            ? [{ value: 'draft' as const, label: 'Drafts', count: draftCount }]
            : []),
        { value: 'featured', label: 'Featured', count: metrics.featured },
        { value: 'bilingual', label: 'Bilingual', count: metrics.bilingual },
    ];

    return (
        <div className="mx-auto w-full min-w-0 max-w-360 space-y-2 overflow-x-clip sm:space-y-6">
            {/* Header Banner */}
            <FadeIn>
                <div className="relative flex w-full min-w-0 max-w-full flex-wrap items-start justify-between gap-3 overflow-hidden rounded-2xl bg-linear-to-r from-slate-900 via-teal-800 to-emerald-700 p-4 text-white shadow-lg shadow-teal-950/20 ring-1 ring-white/10 sm:flex-nowrap sm:items-center sm:gap-4 sm:p-6">
                    <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-teal-300/20 blur-3xl" />
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-emerald-300/10 blur-3xl" />

                    <div className="relative z-10 min-w-0 flex-1">
                        {/* <p className="text- font-semibold tracking-[0.18em] text-teal-200/90 uppercase">
                            Deepak CMS
                        </p> */}
                        <h1 className="mt-1 text-lg font-bold tracking-tight sm:text-2xl">
                            Notes Console
                        </h1>
                        <p className="mt-1 text- leading-snug text-teal-100/90 sm:text-sm">
                            Manage <span className='hidden md:inline'>bilingual</span> notes for{' '}
                            <a
                                href="https://notes.deepakpun.com"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium break-all text-white underline decoration-teal-300/50 underline-offset-4 transition-colors hover:decoration-white"
                            >
                                https://notes.deepakpun.com
                            </a>
                        </p>
                    </div>

                    {isAdmin && (
                        <Link
                            href="/notes/new"
                            className="relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-teal-900 shadow-sm ring-1 ring-black/5 transition hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-4 sm:py-2.5"
                        >
                            <Plus className="h-4 w-4" />
                            New Note
                        </Link>
                    )}
                </div>
            </FadeIn>

            {/* Notes List */}
            <FadeIn delay={0.14}>
                <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-teal-200/80 bg-white/90 shadow-xs backdrop-blur-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-3 sm:px-6 sm:py-4">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-slate-900">
                                {query ? 'Search Results' : statusLabels[status]}
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Showing {showingFrom}–{showingTo} of {filteredTotal}
                            </p>
                        </div>

                        {!isAdmin && (
                            <span className="max-w-full rounded-full bg-slate-100 px-2.5 py-1 text- leading-snug font-medium wrap-break-word text-slate-600 sm:px-3 sm:text-xs">
                                Read-only view: sign in as Admin to manage notes
                            </span>
                        )}
                    </div>

                    {/* Filter Tabs + Full-Width Search */}
                    <div className="min-w-0 space-y-2.5 border-b border-slate-200 px-3 py-3 sm:space-y-3 sm:px-6 sm:py-4">
                        <nav className="flex w-full min-w-0 max-w-full flex-wrap text-xs items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden">
                            {tabs.map((tab) => {
                                const isActive = tab.value === status;
                                return (
                                    <Link
                                        key={tab.value}
                                        href={buildNotesHref({ status: tab.value })}
                                        className={
                                            isActive
                                                ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-600 px-2.5 py-1.5 text- font-semibold whitespace-nowrap text-white sm:gap-2 sm:px-3 sm:text-sm'
                                                : 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-2.5 py-1.5 text- font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 sm:gap-2 sm:px-3 sm:text-sm'
                                        }
                                    >
                                        {tab.label}
                                        <span
                                            className={
                                                isActive
                                                    ? 'rounded-full bg-white/20 px-1.5 text-xs'
                                                    : 'rounded-full bg-slate-100 px-1.5 text-xs text-slate-600'
                                            }
                                        >
                                            {tab.count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <form action="/notes" method="get" className="flex w-full min-w-0 max-w-full items-center gap-1.5 sm:gap-2">
                            {status !== 'all' && (
                                <input type="hidden" name="status" value={status} />
                            )}
                            <input
                                type="search"
                                name="q"
                                defaultValue={query}
                                placeholder="Search title, slug, or tag"
                                className="h-10 w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 sm:px-3"
                            />
                            {(status !== 'all' || query) && (
                                <Link
                                    href="/notes"
                                    className="inline-flex h-10 shrink-0 items-center rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:px-3"
                                >
                                    Clear
                                </Link>
                            )}
                            <button
                                type="submit"
                                className="h-10 shrink-0 cursor-pointer rounded-lg bg-teal-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 sm:px-4"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {notes.length === 0 ? (
                        <div className="p-8 text-center sm:p-12">
                            <FileText className="mx-auto h-10 w-10 text-teal-500/70" />
                            <p className="mt-3 text-sm font-medium text-slate-700">
                                {query || status !== 'all'
                                    ? 'No notes match this view.'
                                    : 'No notes found in MongoDB yet.'}
                            </p>
                            {query || status !== 'all' ? (
                                <Link
                                    href="/notes"
                                    className="mt-2 inline-block text-sm font-medium text-teal-700 hover:text-teal-900"
                                >
                                    Clear search and filters
                                </Link>
                            ) : (
                                <p className="mt-1 text-xs text-slate-500">
                                    Click “New Note” above once the editor route is wired up.
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="min-w-0 divide-y divide-slate-200/80">
                            {notes.map((note) => {
                                const id = note._id!.toString();
                                const hasNepali = Boolean(note.translations.ne?.title);
                                const pubDate = new Date(note.pubDate);

                                return (
                                    <div
                                        key={id}
                                        className="flex w-full min-w-0 max-w-full flex-col gap-2.5 px-3 py-3 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
                                    >
                                        {/* Note info: title, slug, then one pill row */}
                                        <div className="flex min-w-0 flex-1 items-start gap-3">
                                            <FileText className="mt-1 hidden h-5 w-5 shrink-0 text-teal-600 sm:block" />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                                    <h3 className="min-w-0 leading-snug font-semibold wrap-break-word text-slate-900">
                                                        {note.translations.en.title}
                                                    </h3>
                                                    {note.featured && (
                                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text- leading-4 font-bold text-amber-900 shadow-2xs sm:gap-1.5 sm:px-3 sm:py-1 sm:text-sm">
                                                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-700 sm:h-4 sm:w-4" />
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="mt-0.5 max-w-full truncate text-xs text-slate-500">
                                                    /notes/{note.slug}
                                                </p>

                                                <div className="mt-2 flex max-w-full flex-wrap items-center gap-1.5 sm:mt-2.5 sm:gap-2.5">
                                                    {note.isPublished ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text- leading-4 font-bold whitespace-nowrap text-emerald-900 shadow-2xs sm:gap-1.5 sm:px-3 sm:py-1 sm:text-sm">
                                                            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                            Published
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text- leading-4 font-bold whitespace-nowrap text-orange-900 shadow-2xs sm:gap-1.5 sm:px-3 sm:py-1 sm:text-sm">
                                                            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                            Draft
                                                        </span>
                                                    )}

                                                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text- leading-4 font-bold whitespace-nowrap text-sky-900 shadow-2xs sm:gap-1.5 sm:px-3 sm:py-1 sm:text-sm">
                                                        <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                        EN {hasNepali ? '+ NE' : 'only'}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text- leading-4 font-semibold whitespace-nowrap text-slate-700 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-sm">
                                                        <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                        <span className="sm:hidden">
                                                            {pubDate.toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })}
                                                        </span>
                                                        <span className="hidden sm:inline">
                                                            {pubDate.toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            })}
                                                        </span>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action bar: Read on its own, admin icons grouped */}
                                        <div className="flex w-full min-w-0 max-w-full items-center gap-2 lg:w-auto lg:shrink-0">
                                            <Link
                                                href={`/notes/${id}`}
                                                className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:flex-none sm:min-w-28"
                                            >
                                                <BookOpen className="h-4 w-4 shrink-0" />
                                                Read
                                            </Link>

                                            {isAdmin && (
                                                <div className="ml-auto flex shrink-0 items-stretch divide-x divide-slate-300 overflow-hidden rounded-lg border border-slate-300 bg-white lg:ml-0">
                                                    <Link
                                                        href={`/notes/${id}/edit`}
                                                        title="Edit"
                                                        aria-label="Edit"
                                                        className="inline-flex h-9 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-50"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>

                                                    <form
                                                        action={async () => {
                                                            'use server';
                                                            await toggleNotePublish(
                                                                id,
                                                                !note.isPublished,
                                                            );
                                                        }}
                                                        className="flex"
                                                    >
                                                        <button
                                                            type="submit"
                                                            title={
                                                                note.isPublished
                                                                    ? 'Unpublish'
                                                                    : 'Publish'
                                                            }
                                                            aria-label={
                                                                note.isPublished
                                                                    ? 'Unpublish'
                                                                    : 'Publish'
                                                            }
                                                            className="inline-flex h-9 w-10 cursor-pointer items-center justify-center text-slate-700 transition-colors hover:bg-slate-50"
                                                        >
                                                            {note.isPublished ? (
                                                                <EyeOff className="h-4 w-4" />
                                                            ) : (
                                                                <Eye className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    </form>

                                                    <form
                                                        action={async () => {
                                                            'use server';
                                                            await deleteNote(id);
                                                        }}
                                                        className="flex"
                                                    >
                                                        <button
                                                            type="submit"
                                                            title="Delete"
                                                            aria-label="Delete"
                                                            className="inline-flex h-9 w-10 cursor-pointer items-center justify-center text-red-600 transition-colors hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </form>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex max-w-full flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3 py-3 sm:gap-3 sm:px-6 sm:py-4">
                            <p className="text-xs text-slate-600 sm:text-sm">
                                Page {page} of {totalPages}
                            </p>

                            <div className="flex min-w-0 flex-wrap items-center gap-1">
                                {page > 1 ? (
                                    <Link
                                        href={buildNotesHref({ page: page - 1 })}
                                        aria-label="Previous page"
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-300">
                                        <ChevronLeft className="h-4 w-4" />
                                    </span>
                                )}

                                {getPageNumbers(page, totalPages).map((item, index) =>
                                    item === 'ellipsis' ? (
                                        <span
                                            key={`ellipsis-${index}`}
                                            className="inline-flex h-8 min-w-8 items-center justify-center px-1 text-sm text-slate-400"
                                        >
                                            …
                                        </span>
                                    ) : item === page ? (
                                        <span
                                            key={item}
                                            aria-current="page"
                                            className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-teal-600 px-2 text-sm font-semibold text-white"
                                        >
                                            {item}
                                        </span>
                                    ) : (
                                        <Link
                                            key={item}
                                            href={buildNotesHref({ page: item })}
                                            className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                        >
                                            {item}
                                        </Link>
                                    ),
                                )}

                                {page < totalPages ? (
                                    <Link
                                        href={buildNotesHref({ page: page + 1 })}
                                        aria-label="Next page"
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-300">
                                        <ChevronRight className="h-4 w-4" />
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </FadeIn>
        </div>
    );
}

function NotesConsoleFallback() {
    return (
        <div className="relative w-full min-w-0 max-w-full overflow-hidden rounded-2xl bg-linear-to-r from-slate-900 via-teal-800 to-emerald-700 p-4 text-white shadow-lg shadow-teal-950/20 ring-1 ring-white/10 sm:p-6">
            <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-teal-300/20 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-emerald-300/10 blur-3xl" />

            <div className="relative z-10 min-w-0">
                <p className="text- font-semibold tracking-[0.18em] text-teal-200/90 uppercase">
                    Deepak CMS
                </p>
                <h1 className="mt-1 text-lg font-bold tracking-tight sm:text-2xl">
                    Notes Console
                </h1>
                <p className="mt-1 text- text-teal-100/90 sm:text-sm">
                    Loading notes console...
                </p>
            </div>
        </div>
    );
}

export default function NotesPage({
    searchParams,
}: {
    searchParams: Promise<NotesSearchParams>;
}) {
    return (
        <Suspense fallback={<NotesConsoleFallback />}>
            <NotesConsole searchParams={searchParams} />
        </Suspense>
    );
}