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

function MetricCard({
    label,
    value,
    href,
    labelClassName,
    valueClassName,
}: {
    label: string;
    value: number;
    href?: string;
    labelClassName: string;
    valueClassName: string;
}) {
    const className =
        'block rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs';
    const content = (
        <>
            <p
                className={`text-xs font-semibold uppercase tracking-wider ${labelClassName}`}
            >
                {label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${valueClassName}`}>{value}</p>
        </>
    );

    return href ? (
        <Link
            href={href}
            className={`${className} transition-colors hover:border-teal-400`}
        >
            {content}
        </Link>
    ) : (
        <div className={className}>{content}</div>
    );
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
        <div className="mx-auto max-w-360 space-y-6">
            {/* Header Banner */}
            <FadeIn>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                    <div>
                        <h1 className="text-2xl font-bold">Notes Console</h1>
                        <p className="mt-1 text-sm text-teal-100">
                            Manage bilingual notes for https://notes.deepakpun.com
                        </p>
                    </div>
                    {isAdmin && (
                        <Link
                            href="/notes/new"
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-teal-900 shadow-xs transition-colors hover:bg-teal-50"
                        >
                            <Plus className="h-4 w-4" />
                            New Note
                        </Link>
                    )}
                </div>
            </FadeIn>

            {/* Top Metrics Row */}
            <FadeIn delay={0.08}>
                <div
                    className={`grid gap-4 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                        }`}
                >
                    <MetricCard
                        label="Total Notes"
                        value={metrics.total}
                        href={buildNotesHref({ status: 'all' })}
                        labelClassName="text-slate-500"
                        valueClassName="text-slate-900"
                    />
                    <MetricCard
                        label="Published"
                        value={metrics.published}
                        href={buildNotesHref({ status: 'published' })}
                        labelClassName="text-emerald-700"
                        valueClassName="text-emerald-700"
                    />
                    {isAdmin && (
                        <MetricCard
                            label="Drafts"
                            value={draftCount}
                            href={buildNotesHref({ status: 'draft' })}
                            labelClassName="text-amber-700"
                            valueClassName="text-amber-700"
                        />
                    )}
                    <MetricCard
                        label="EN + NE Bilingual"
                        value={metrics.bilingual}
                        href={buildNotesHref({ status: 'bilingual' })}
                        labelClassName="text-sky-700"
                        valueClassName="text-sky-700"
                    />
                </div>
            </FadeIn>

            {/* Notes List */}
            <FadeIn delay={0.14}>
                <div className="overflow-hidden rounded-xl border border-teal-200/80 bg-white/90 shadow-xs backdrop-blur-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                {query ? 'Search Results' : statusLabels[status]}
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Showing {showingFrom}–{showingTo} of {filteredTotal}
                            </p>
                        </div>

                        {!isAdmin && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                Read-only view: sign in as Admin to manage notes
                            </span>
                        )}
                    </div>

                    {/* Filter Tabs + Search */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                        <nav className="flex flex-wrap items-center gap-2">
                            {tabs.map((tab) => {
                                const isActive = tab.value === status;
                                return (
                                    <Link
                                        key={tab.value}
                                        href={buildNotesHref({ status: tab.value })}
                                        className={
                                            isActive
                                                ? 'inline-flex items-center gap-2 rounded-full bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white'
                                                : 'inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50'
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

                        <div className="flex flex-wrap items-center gap-2">
                            {(status !== 'all' || query) && (
                                <Link
                                    href="/notes"
                                    className="text-sm font-medium text-teal-700 hover:text-teal-900"
                                >
                                    Clear
                                </Link>
                            )}

                            <form action="/notes" method="get" className="flex items-center gap-2">
                                {status !== 'all' && (
                                    <input type="hidden" name="status" value={status} />
                                )}
                                <input
                                    type="search"
                                    name="q"
                                    defaultValue={query}
                                    placeholder="Search title, slug, or tag"
                                    className="h-9 w-56 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-teal-500"
                                />
                                <button
                                    type="submit"
                                    className="h-9 cursor-pointer rounded-lg bg-teal-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                                >
                                    Search
                                </button>
                            </form>
                        </div>
                    </div>

                    {notes.length === 0 ? (
                        <div className="p-12 text-center">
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
                        <div className="divide-y divide-slate-200/80">
                            {notes.map((note) => {
                                const id = note._id!.toString();
                                const hasNepali = Boolean(note.translations.ne?.title);

                                return (
                                    <div
                                        key={id}
                                        className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <FileText className="mt-1 h-5 w-5 shrink-0 text-teal-600" />
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold text-slate-900">
                                                        {note.translations.en.title}
                                                    </h3>
                                                    {note.featured && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                                                            <Star className="h-3 w-3" />
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    /notes/{note.slug}
                                                </p>

                                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                                                    <span className="inline-flex items-center gap-1 text-slate-500">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        {new Date(note.pubDate).toLocaleDateString(
                                                            'en-US',
                                                            {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            },
                                                        )}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800">
                                                        <Globe className="h-3 w-3" />
                                                        EN {hasNepali ? '+ NE' : 'only'}
                                                    </span>

                                                    {note.isPublished ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Published
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                                                            <Clock className="h-3 w-3" />
                                                            Draft
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {/* Read button available to everyone */}
                                            <Link
                                                href={`/notes/${id}`}
                                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                            >
                                                <BookOpen className="h-4 w-4" />
                                                Read
                                            </Link>

                                            {isAdmin && (
                                                <>
                                                    <Link
                                                        href={`/notes/${id}/edit`}
                                                        title="Edit"
                                                        aria-label="Edit"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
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
                                                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50"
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
                                                    >
                                                        <button
                                                            type="submit"
                                                            title="Delete"
                                                            aria-label="Delete"
                                                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition-colors hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </form>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
                            <p className="text-sm text-slate-600">
                                Page {page} of {totalPages}
                            </p>

                            <div className="flex items-center gap-1">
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
        <div className="mx-auto max-w-360 space-y-6">
            <div className="rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                <h1 className="text-2xl font-bold">Notes Console</h1>
                <p className="mt-1 text-sm text-teal-100">Loading notes console...</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="h-24 animate-pulse rounded-xl border border-teal-200/80 bg-white/85 p-5"
                    />
                ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-teal-200/80 bg-white/90 shadow-xs">
                {[1, 2, 3, 4, 5].map((item) => (
                    <div
                        key={item}
                        className="h-16 animate-pulse border-b border-slate-200 px-6 py-4 last:border-b-0"
                    />
                ))}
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