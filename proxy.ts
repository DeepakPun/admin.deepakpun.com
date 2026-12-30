import { NextRequest, NextResponse } from 'next/server';

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

export function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Only rate-limit login attempts and POST mutations (Server Actions)
    const isAuthRoute = pathname.startsWith('/api/auth');
    const isMutation = req.method === 'POST';

    if (!isAuthRoute && !isMutation) {
        return NextResponse.next();
    }

    const ip =
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        req.headers.get('x-real-ip') ||
        'unknown';

    const now = Date.now();
    const record = ipHits.get(ip);

    if (!record || now > record.resetAt) {
        ipHits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
        return NextResponse.next();
    }

    if (record.count >= MAX_REQUESTS) {
        return new NextResponse('Too Many Requests', { status: 429 });
    }

    record.count += 1;
    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
