'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';

export function NotesSearch({
    initialQuery,
    status,
}: {
    initialQuery: string;
    status: string;
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [hasValue, setHasValue] = useState(Boolean(initialQuery));
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Sync the input when the URL changes from elsewhere (back button, tab click),
    // but never while the user is typing in it.
    useEffect(() => {
        if (inputRef.current && document.activeElement !== inputRef.current) {
            inputRef.current.value = initialQuery;
            setHasValue(Boolean(initialQuery));
        }
    }, [initialQuery]);

    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    function navigate(q: string) {
        const params = new URLSearchParams();
        if (status !== 'all') params.set('status', status);
        if (q) params.set('q', q);
        const queryString = params.toString();
        startTransition(() => {
            router.replace(queryString ? `/notes?${queryString}` : '/notes', {
                scroll: false,
            });
        });
    }

    function cancelDebounce() {
        if (debounceRef.current) clearTimeout(debounceRef.current);
    }

    return (
        <form
            className="flex gap-2"
            onSubmit={(event) => {
                event.preventDefault();
                cancelDebounce();
                const formData = new FormData(event.currentTarget);
                navigate(String(formData.get('q') ?? '').trim());
            }}
        >
            <div className="relative flex-1 lg:w-72 lg:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                    ref={inputRef}
                    type="search"
                    name="q"
                    defaultValue={initialQuery}
                    placeholder="Search title, slug, or tag"
                    onChange={(event) => {
                        const value = event.target.value;
                        setHasValue(Boolean(value));
                        cancelDebounce();
                        debounceRef.current = setTimeout(() => {
                            navigate(value.trim());
                        }, 350);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
                {hasValue && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            cancelDebounce();
                            if (inputRef.current) inputRef.current.value = '';
                            setHasValue(false);
                            navigate('');
                            inputRef.current?.focus();
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-slate-400 transition-colors hover:text-slate-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
            <button
                type="submit"
                className="inline-flex min-w-20 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-teal-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
            >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </button>
        </form>
    );
}