import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { NoteDocument } from '@/types/note';

export async function GET() {
    const client = await clientPromise;
    const db = client.db('deepak_cms');

    const notes = await db
        .collection<NoteDocument>('notes')
        .find({ isPublished: true })
        .sort({ pubDate: -1 })
        .toArray();

    return NextResponse.json(notes);
}
