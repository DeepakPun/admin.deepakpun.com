import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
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
} from 'lucide-react';
import clientPromise from '@/lib/mongodb';
import { auth } from '@/auth';
import { NoteDocument } from '@/types/note';
import { toggleNotePublish, deleteNote } from '@/actions/notes';
import { FadeIn } from '@/components/FadeIn';

async function NotesConsole() {
    await connection();

    const [session, client] = await Promise.all([auth(), clientPromise]);
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = Boolean(adminEmail && session?.user?.email === adminEmail);

    const db = client.db('deepak_cms');
    const notes = await db
        .collection<NoteDocument>('notes')
        .find()
        .sort({ pubDate: -1 })
        .toArray();

    // Summary Metrics
    const totalNotes = notes.length;
    const publishedCount = notes.filter((n) => n.isPublished).length;
    const draftCount = totalNotes - publishedCount;
    const bilingualCount = notes.filter((n) => Boolean(n.translations?.ne?.title)).length;

    return (
        <div className="max-w-360 mx-auto space-y-6">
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
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Total Notes
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">{totalNotes}</p>
                    </div>

                    <div className="rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                            Published
                        </p>
                        <p className="mt-2 text-3xl font-bold text-emerald-700">{publishedCount}</p>
                    </div>

                    <div className="rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                            Drafts
                        </p>
                        <p className="mt-2 text-3xl font-bold text-amber-700">{draftCount}</p>
                    </div>

                    <div className="rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs">
                        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
                            EN + NE Bilingual
                        </p>
                        <p className="mt-2 text-3xl font-bold text-sky-700">{bilingualCount}</p>
                    </div>
                </div>
            </FadeIn>

            {/* Notes List / Table */}
            <FadeIn delay={0.14}>
                <div className="overflow-hidden rounded-xl border border-teal-200/80 bg-white/90 shadow-xs backdrop-blur-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                        <h2 className="text-base font-semibold text-slate-900">
                            All Notes ({totalNotes})
                        </h2>
                        {!isAdmin && (
                            <span className="text-xs font-medium text-slate-500">
                                Guest Preview: sign in as Admin to modify
                            </span>
                        )}
                    </div>

                    {notes.length === 0 ? (
                        <div className="p-12 text-center">
                            <FileText className="mx-auto h-10 w-10 text-teal-500/70" />
                            <p className="mt-3 text-sm font-medium text-slate-700">
                                No notes found in MongoDB yet.
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Click &ldquo;New Note&rdquo; above once the editor route is wired up.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-200/80">
                            {notes.map((note) => {
                                const id = note._id!.toString();
                                const hasNepali = Boolean(note.translations?.ne?.title);

                                return (
                                    <div
                                        key={id}
                                        className="flex flex-col justify-between gap-4 p-5 transition-colors odd:bg-white even:bg-linear-to-r even:from-sky-100/85 even:via-teal-100/80 even:to-emerald-100/85 hover:bg-sky-200/60 sm:flex-row sm:items-center"
                                    >
                                        {/* Left: Title, Slug, Badges */}
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-slate-900">
                                                    {note.translations.en.title}
                                                </h3>
                                                {note.featured && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text- font-semibold text-amber-800">
                                                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                        Featured
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                                <span className="font-mono text-teal-700">/notes/{note.slug}</span>
                                                <span>•</span>
                                                <span>
                                                    {new Date(note.pubDate).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                    })}
                                                </span>
                                                <span>•</span>
                                                <span className="inline-flex items-center gap-1 font-medium text-sky-700">
                                                    <Globe className="h-3 w-3" />
                                                    EN {hasNepali ? '+ NE' : 'only'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Right: Status Badge + Action Buttons */}
                                        <div className="flex flex-wrap items-center gap-2">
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

                                            {isAdmin && (
                                                <>
                                                    {/* Publish / Unpublish Toggle */}
                                                    <form
                                                        action={async () => {
                                                            'use server';
                                                            await toggleNotePublish(id, !note.isPublished);
                                                        }}
                                                    >
                                                        <button
                                                            type="submit"
                                                            title={note.isPublished ? 'Unpublish' : 'Publish'}
                                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                                        >
                                                            {note.isPublished ? (
                                                                <>
                                                                    <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                                                                    Unpublish
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                                                    Publish
                                                                </>
                                                            )}
                                                        </button>
                                                    </form>

                                                    {/* Edit Link */}
                                                    <Link
                                                        href={`/notes/${id}/edit`}
                                                        title="Edit Note"
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-900 transition-colors hover:bg-teal-100"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Edit
                                                    </Link>

                                                    {/* Delete Action */}
                                                    <form
                                                        action={async () => {
                                                            'use server';
                                                            await deleteNote(id);
                                                        }}
                                                    >
                                                        <button
                                                            type="submit"
                                                            title="Delete Note"
                                                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Delete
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
                </div>
            </FadeIn>
        </div>
    );
}

function NotesConsoleFallback() {
    return (
        <div className="max-w-360 mx-auto space-y-6" aria-busy="true">
            <div className="rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                <h1 className="text-2xl font-bold">Notes Console</h1>
                <p className="mt-1 text-sm text-teal-100">Loading notes console...</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className="rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs"
                    >
                        <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                        <div className="mt-3 h-8 w-12 animate-pulse rounded bg-slate-200" />
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-teal-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xs">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                <div className="mt-5 space-y-3">
                    <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                </div>
            </div>
        </div>
    );
}

export default function NotesPage() {
    return (
        <Suspense
            fallback={<NotesConsoleFallback />}
        >
            <NotesConsole />
        </Suspense>
    );
}