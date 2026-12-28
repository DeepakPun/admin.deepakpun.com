import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { ObjectId } from 'mongodb';
import { auth } from '@/auth';
import clientPromise from '@/lib/mongodb';
import { NoteDocument, SerializedNote } from '@/types/note';
import { NoteForm } from '@/components/NoteForm';

async function EditNoteLoader({ params }: { params: Promise<{ id: string }> }) {
    await connection();

    const session = await auth();
    const isAdmin = Boolean(session?.user?.email === process.env.ADMIN_EMAIL);

    if (!isAdmin) {
        redirect('/notes');
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        notFound();
    }

    const client = await clientPromise;
    const db = client.db('deepak_cms');
    const doc = await db
        .collection<NoteDocument>('notes')
        .findOne({ _id: new ObjectId(id) });

    if (!doc) {
        notFound();
    }

    const serializedNote: SerializedNote = {
        _id: doc._id!.toString(),
        slug: doc.slug,
        translations: doc.translations,
        heroImage: doc.heroImage || '/blog.jpg',
        featured: Boolean(doc.featured),
        isPublished: Boolean(doc.isPublished),
        tags: doc.tags || [],
        pubDate: new Date(doc.pubDate).toISOString(),
        updatedDate: new Date(doc.updatedDate).toISOString(),
    };

    return (
        <NoteForm
            defaultPubDate={serializedNote.pubDate.split('T')[0]}
            initialNote={serializedNote}
        />
    );
}

export default function EditNotePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense
            fallback={
                <div className="max-w-4xl rounded-xl border border-teal-200/80 bg-white/80 p-8 text-sm text-teal-800">
                    Loading note editor...
                </div>
            }
        >
            <EditNoteLoader params={params} />
        </Suspense>
    );
}