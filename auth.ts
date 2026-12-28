import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [GitHub],
    callbacks: {
        async signIn({ user, profile }) {
            // console.log('AUTH DEBUG:', {
            //     returnedEmail: user.email,
            //     envEmail: process.env.ADMIN_EMAIL,
            //     returnedId: profile?.id,
            //     envId: process.env.ADMIN_GITHUB_ID,
            // });

            const isMatchingGitHubId = Boolean(
                profile?.id && String(profile.id) === process.env.ADMIN_GITHUB_ID
            );

            // Optional: only check email if GitHub actually returned one
            const isMatchingEmail =
                !process.env.ADMIN_EMAIL || user.email === process.env.ADMIN_EMAIL;

            return isMatchingGitHubId && isMatchingEmail;
        },
    },
});
