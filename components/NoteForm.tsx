'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Sparkles } from 'lucide-react';
import { createNote, updateNote } from '@/actions/notes';
import { SerializedNote } from '@/types/note';

export function NoteForm({
    defaultPubDate,
    initialNote,
}: {
    defaultPubDate: string;
    initialNote?: SerializedNote;
}) {
    const isEditing = Boolean(initialNote);
    const [activeLang, setActiveLang] = useState<'en' | 'ne'>('en');
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Pre-fill from initialNote when editing
    const [slug, setSlug] = useState(initialNote?.slug || '');
    const [slugTouched, setSlugTouched] = useState(isEditing);
    const [heroImage, setHeroImage] = useState(initialNote?.heroImage || '/blog.jpg');
    const [tags, setTags] = useState(initialNote?.tags.join(', ') || '');
    const [pubDate, setPubDate] = useState(
        initialNote ? initialNote.pubDate.split('T')[0] : defaultPubDate
    );
    const [featured, setFeatured] = useState(initialNote?.featured ?? false);
    const [isPublished, setIsPublished] = useState(initialNote?.isPublished ?? true);

    // English fields
    const [enTitle, setEnTitle] = useState(initialNote?.translations.en.title || '');
    const [enDescription, setEnDescription] = useState(
        initialNote?.translations.en.description || ''
    );
    const [enContent, setEnContent] = useState(initialNote?.translations.en.content || '');

    // Nepali fields
    const [neTitle, setNeTitle] = useState(initialNote?.translations.ne?.title || '');
    const [neDescription, setNeDescription] = useState(
        initialNote?.translations.ne?.description || ''
    );
    const [neContent, setNeContent] = useState(initialNote?.translations.ne?.content || '');

    function handleEnTitleChange(value: string) {
        setEnTitle(value);
        if (!slugTouched) {
            const generated = value
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            setSlug(generated);
        }
    }

    function handleSubmit(formData: FormData) {
        setError(null);
        startTransition(async () => {
            try {
                if (initialNote) {
                    await updateNote(initialNote._id, formData);
                } else {
                    await createNote(formData);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to save note.');
            }
        });
    }

    return (
        <div className="max-w-360 mx-auto space-y-6">
            {/* Header Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-linear-to-r from-sky-600 via-teal-600 to-emerald-600 p-6 text-white shadow-md">
                <div>
                    <h1 className="text-2xl font-bold">
                        {isEditing ? 'Edit Note' : 'Create New Note'}
                    </h1>
                    <p className="mt-1 text-sm text-teal-100">
                        {isEditing
                            ? `Updating /notes/${initialNote?.slug}`
                            : 'Write in English and optionally add a Nepali translation before publishing.'}
                    </p>
                </div>

                <Link
                    href="/notes"
                    className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Console
                </Link>
            </div>

            {/* Form Card */}
            <form
                action={handleSubmit}
                className="space-y-6 rounded-xl border border-teal-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8"
            >
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                        {error}
                    </div>
                )}

                {/* Shared Frontmatter Metadata */}
                <div className="space-y-4 border-b border-slate-200 pb-6">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800">
                        Frontmatter &amp; Routing Metadata
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                                URL Slug *
                            </label>
                            <input
                                name="slug"
                                value={slug}
                                onChange={(e) => {
                                    setSlugTouched(true);
                                    setSlug(e.target.value);
                                }}
                                required
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                                Publish Date
                            </label>
                            <input
                                type="date"
                                name="pubDate"
                                value={pubDate}
                                onChange={(e) => setPubDate(e.target.value)}
                                required
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                                Hero Image Path
                            </label>
                            <input
                                name="heroImage"
                                value={heroImage}
                                onChange={(e) => setHeroImage(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                                Tags (comma-separated)
                            </label>
                            <input
                                name="tags"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 pt-1">
                        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                            <input
                                type="checkbox"
                                name="isPublished"
                                checked={isPublished}
                                onChange={(e) => setIsPublished(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                            />
                            Published (`isPublished: true`)
                        </label>

                        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                            <input
                                type="checkbox"
                                name="featured"
                                checked={featured}
                                onChange={(e) => setFeatured(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                            />
                            Featured Note (`featured: true`)
                        </label>
                    </div>
                </div>

                {/* Language Switcher Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-teal-600" />
                        <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800">
                            Localized Content
                        </h2>
                    </div>

                    <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => setActiveLang('en')}
                            className={`rounded-md px-3.5 py-1.5 transition-all ${activeLang === 'en'
                                ? 'bg-linear-to-r from-sky-600 to-teal-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            English (en) *
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveLang('ne')}
                            className={`rounded-md px-3.5 py-1.5 transition-all ${activeLang === 'ne'
                                ? 'bg-linear-to-r from-teal-600 to-emerald-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            नेपाली (ne)
                        </button>
                    </div>
                </div>

                {/* English Fields */}
                <div className={activeLang === 'en' ? 'space-y-4' : 'hidden'}>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            English Title *
                        </label>
                        <input
                            name="enTitle"
                            value={enTitle}
                            onChange={(e) => handleEnTitleChange(e.target.value)}
                            required
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            English Description (SEO Summary) *
                        </label>
                        <textarea
                            name="enDescription"
                            value={enDescription}
                            onChange={(e) => setEnDescription(e.target.value)}
                            rows={2}
                            required
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-teal-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            English Markdown Body *
                        </label>
                        <textarea
                            name="enContent"
                            value={enContent}
                            onChange={(e) => setEnContent(e.target.value)}
                            rows={14}
                            required
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm leading-relaxed focus:border-teal-500 focus:outline-none"
                        />
                    </div>
                </div>

                {/* Nepali Fields */}
                <div className={activeLang === 'ne' ? 'space-y-4' : 'hidden'}>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Nepali Title (Optional)
                        </label>
                        <input
                            name="neTitle"
                            value={neTitle}
                            onChange={(e) => setNeTitle(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Nepali Description (Optional)
                        </label>
                        <textarea
                            name="neDescription"
                            value={neDescription}
                            onChange={(e) => setNeDescription(e.target.value)}
                            rows={2}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-teal-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Nepali Markdown Body (Optional)
                        </label>
                        <textarea
                            name="neContent"
                            value={neContent}
                            onChange={(e) => setNeContent(e.target.value)}
                            rows={14}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm leading-relaxed focus:border-teal-500 focus:outline-none"
                        />
                    </div>
                </div>

                {/* Submit Footer */}
                <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-6">
                    <Link
                        href="/notes"
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-sky-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Save className="h-4 w-4" />
                        {isPending ? 'Saving...' : isEditing ? 'Update Note' : 'Save Note'}
                    </button>
                </div>
            </form>
        </div>
    );
}