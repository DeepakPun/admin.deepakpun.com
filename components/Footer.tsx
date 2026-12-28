import { cacheLife } from 'next/cache';

async function getCurrentYear() {
    'use cache';
    cacheLife('max');
    return new Date().getFullYear();
}

export async function Footer() {
    const year = await getCurrentYear();

    return (
        <footer className="border-t border-teal-500/30 bg-linear-to-r from-sky-800 via-teal-700 to-emerald-800 py-4 px-6 text-center text-xs text-teal-100 shadow-inner">
            &copy; {year} Deepak Pun. All rights reserved.
        </footer>
    );
}
