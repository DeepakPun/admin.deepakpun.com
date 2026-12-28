'use server';

import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import clientPromise from '@/lib/mongodb';
import { requireAdmin } from '@/lib/require-admin';
import { NoteDocument } from '@/types/note';
import { triggerAstroDeploy } from '@/lib/trigger-astro-deploy';

export async function createNote(formData: FormData) {
    await requireAdmin();

    const rawSlug = (formData.get('slug') as string) || '';
    const slug = rawSlug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '');

    if (!slug) {
        throw new Error('A valid URL slug is required.');
    }

    const enTitle = (formData.get('enTitle') as string).trim();
    const enDescription = (formData.get('enDescription') as string).trim();
    const enContent = (formData.get('enContent') as string).trim();

    const neTitle = (formData.get('neTitle') as string | null)?.trim() || '';
    const neDescription = (formData.get('neDescription') as string | null)?.trim() || '';
    const neContent = (formData.get('neContent') as string | null)?.trim() || '';

    const heroImage = ((formData.get('heroImage') as string | null)?.trim()) || '/blog.jpg';
    const featured = formData.get('featured') === 'on';
    const isPublished = formData.get('isPublished') === 'on';
    const pubDateInput = formData.get('pubDate') as string | null;
    const pubDate = pubDateInput ? new Date(pubDateInput) : new Date();

    const tagsRaw = (formData.get('tags') as string | null) || '';
    const tags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

    const translations: NoteDocument['translations'] = {
        en: {
            title: enTitle,
            description: enDescription,
            content: enContent,
        },
    };

    if (neTitle || neDescription || neContent) {
        translations.ne = {
            title: neTitle,
            description: neDescription,
            content: neContent,
        };
    }

    const client = await clientPromise;
    const db = client.db('deepak_cms');
    const collection = db.collection<NoteDocument>('notes');

    // Prevent accidental duplicate slugs
    const existing = await collection.findOne({ slug });
    if (existing) {
        throw new Error(`A note with slug "${slug}" already exists.`);
    }

    await collection.insertOne({
        slug,
        translations,
        heroImage,
        featured,
        isPublished,
        tags,
        pubDate,
        updatedDate: new Date(),
    });

    await triggerAstroDeploy()
    revalidatePath('/notes');
    redirect('/notes');
}

export async function toggleNotePublish(id: string, nextState: boolean) {
    await requireAdmin();

    const client = await clientPromise;
    const db = client.db('deepak_cms');
    await db.collection<NoteDocument>('notes').updateOne(
        { _id: new ObjectId(id) },
        { $set: { isPublished: nextState, updatedDate: new Date() } }
    );

    await triggerAstroDeploy()
    revalidatePath('/notes');
}

export async function deleteNote(id: string) {
    await requireAdmin();

    const client = await clientPromise;
    const db = client.db('deepak_cms');
    await db.collection<NoteDocument>('notes').deleteOne({ _id: new ObjectId(id) });

    await triggerAstroDeploy()
    revalidatePath('/notes');
}

export async function updateNote(id: string, formData: FormData) {
    await requireAdmin();

    const rawSlug = (formData.get('slug') as string) || '';
    const slug = rawSlug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '');

    const enTitle = (formData.get('enTitle') as string).trim();
    const enDescription = (formData.get('enDescription') as string).trim();
    const enContent = (formData.get('enContent') as string).trim();

    const neTitle = (formData.get('neTitle') as string | null)?.trim() || '';
    const neDescription = (formData.get('neDescription') as string | null)?.trim() || '';
    const neContent = (formData.get('neContent') as string | null)?.trim() || '';

    const heroImage = ((formData.get('heroImage') as string | null)?.trim()) || '/blog.jpg';
    const featured = formData.get('featured') === 'on';
    const isPublished = formData.get('isPublished') === 'on';
    const pubDateInput = formData.get('pubDate') as string | null;
    const pubDate = pubDateInput ? new Date(pubDateInput) : new Date();

    const tagsRaw = (formData.get('tags') as string | null) || '';
    const tags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

    const translations: NoteDocument['translations'] = {
        en: { title: enTitle, description: enDescription, content: enContent },
    };

    if (neTitle || neDescription || neContent) {
        translations.ne = { title: neTitle, description: neDescription, content: neContent };
    }

    const client = await clientPromise;
    const db = client.db('deepak_cms');
    const collection = db.collection<NoteDocument>('notes');

    // Ensure slug isn't colliding with a different note
    const duplicate = await collection.findOne({
        slug,
        _id: { $ne: new ObjectId(id) },
    });
    if (duplicate) {
        throw new Error(`Another note already uses slug "${slug}".`);
    }

    await collection.updateOne(
        { _id: new ObjectId(id) },
        {
            $set: {
                slug,
                translations,
                heroImage,
                featured,
                isPublished,
                tags,
                pubDate,
                updatedDate: new Date(),
            },
            ...(!translations.ne ? { $unset: { 'translations.ne': '' } } : {}),
        }
    );

    await triggerAstroDeploy();
    revalidatePath('/notes');
    redirect('/notes');
}
