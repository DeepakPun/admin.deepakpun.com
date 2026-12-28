import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { auth } from '@/auth';
import { NoteForm } from '@/components/NoteForm';
import { FadeIn } from '@/components/FadeIn';

async function NewNoteGate() {
    await connection();

    const session = await auth();
    const isAdmin = Boolean(session?.user?.email === process.env.ADMIN_EMAIL);

    if (!isAdmin) {
        redirect('/notes');
    }

    const today = new Date().toISOString().split('T')[0];

    return <NoteForm defaultPubDate={today} />;
}

export default function NewNotePage() {
    return (
        <FadeIn>
            <Suspense
                fallback={
                    <div className="max-w-8xl rounded-xl border border-teal-200/80 bg-white/80 p-8 text-sm text-teal-800">
                        Loading note editor...
                    </div>
                }
            >
                <NewNoteGate />
            </Suspense>
        </FadeIn>
    );
}