import { ObjectId } from 'mongodb';

export interface NoteContent {
    title: string;
    description: string;
    content: string; // Raw Markdown body (without frontmatter)
}

export interface NoteDocument {
    _id?: ObjectId;
    slug: string;          // e.g., "capstone-02-serverless-aws"
    translations: {
        en: NoteContent;
        ne?: NoteContent;
    };
    heroImage: string;     // e.g., "/images/default.jpg" or full URL
    featured: boolean;
    isPublished: boolean;
    tags: string[];
    pubDate: Date;
    updatedDate: Date;
}

export interface SerializedNote {
    _id: string;
    slug: string;
    translations: {
        en: NoteContent;
        ne?: NoteContent;
    };
    heroImage: string;
    featured: boolean;
    isPublished: boolean;
    tags: string[];
    pubDate: string;
    updatedDate: string;
}
