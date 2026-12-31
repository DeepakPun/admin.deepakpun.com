export function resolveNoteImageSrc(src?: string | null) {
    const value = src?.trim();
    if (!value) return null;

    const absolutePrefixes = ['http://', 'https://', 'data:', 'blob:'];
    if (absolutePrefixes.some((prefix) => value.startsWith(prefix))) {
        return value;
    }

    let path = value;
    while (path.startsWith('../') || path.startsWith('./')) {
        path = path.slice(path.indexOf('/') + 1);
    }
    while (path.startsWith('/')) {
        path = path.slice(1);
    }
    if (path.startsWith('public/')) {
        path = path.slice('public/'.length);
    }
    if (path.startsWith('src/')) {
        path = path.slice('src/'.length);
    }
    if (path.startsWith('assets/')) {
        path = path.slice('assets/'.length);
    }

    if (
        path === 'blog.jpg' ||
        path === 'images/blog.jpg' ||
        path === 'images/notes/blog.jpg' ||
        path === 'notes/images/blog.jpg'
    ) {
        return '/blog.jpg';
    }

    if (path.startsWith('notes/images/')) {
        path = `images/notes/${path.slice('notes/images/'.length)}`;
    } else if (path.startsWith('images/notes/')) {
        // Already correct, leave as is.
    } else if (path.startsWith('images/')) {
        const rest = path.slice('images/'.length);
        if (!rest.includes('/')) {
            path = `images/notes/${rest}`;
        }
    } else if (!path.includes('/')) {
        path = `images/notes/${path}`;
    }

    return `/${path}`;
}