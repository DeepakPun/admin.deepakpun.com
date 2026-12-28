import { auth } from '@/auth';

export async function requireAdmin() {
    const session = await auth();

    if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
        throw new Error('Unauthorized: Admin access required.');
    }

    return session.user;
}
