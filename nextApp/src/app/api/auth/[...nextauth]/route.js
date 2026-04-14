import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            authorization: {
                params: {
                    scope: 'openid email profile https://www.googleapis.com/auth/contacts.readonly',
                    access_type: 'offline',
                    prompt: 'consent',
                },
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === 'google') {
                try {
                    const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
                    const res = await fetch(`${apiUrl}/auth/google`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            name: user.name,
                            email: user.email,
                            googleId: account.providerAccountId,
                            avatar: user.image,
                        }),
                    });
                    const data = await res.json();
                    if (res.ok) {
                        user.appToken = data.token;
                        user.avatar = data.user?.avatar;
                    }
                    // Always return true — don't block sign-in even if server is down
                } catch (err) {
                    console.error('Google auth server error:', err.message);
                }
            }
            return true;
        },
        async jwt({ token, user, account }) {
            if (user?.appToken) token.appToken = user.appToken;
            if (user?.avatar) token.avatar = user.avatar;
            if (account?.access_token) token.accessToken = account.access_token;
            return token;
        },
        async session({ session, token }) {
            session.appToken = token.appToken;
            session.user.avatar = token.avatar;
            session.accessToken = token.accessToken;
            return session;
        },
    },
    pages: {
        signIn: '/login',
    },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
