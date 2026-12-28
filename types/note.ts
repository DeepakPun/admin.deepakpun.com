import { ObjectId } from 'mongodb';

export interface Note {
    _id?: ObjectId;
    slug: string;        // e.g., "docker-nginx-setup"
    title: string;
    content: string;     // Raw Markdown body
    tags: string[];
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
}
