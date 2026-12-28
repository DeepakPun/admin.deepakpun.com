'use server';

import { signIn, signOut } from '@/auth';

export async function loginWithGitHub() {
    await signIn('github');
}

export async function logoutAdmin() {
    await signOut({ redirectTo: '/' });
}
