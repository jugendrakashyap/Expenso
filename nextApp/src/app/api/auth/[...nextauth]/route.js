import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import dns from 'dns';

// Fix for Node.js 18+ IPv6 DNS resolution timeouts with Google APIs
dns.setDefaultResultOrder('ipv4first');

async function refreshGoogleAccessToken(token) {
    try {
        if (!token.refreshToken) {
            return { ...token, accessToken: null, error: 'RefreshAccessTokenError' };
        }

        const params = new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID || '',
            client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
            grant_type: 'refresh_token',
            refresh_token: token.refreshToken,
        });

        const res = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString(),
        });

        const refreshed = await res.json();

        if (!res.ok || !refreshed.access_token) {
            console.error('NextAuth: Failed to refresh Google access token:', refreshed);
            return { ...token, accessToken: null, error: 'RefreshAccessTokenError' };
        }

        return {
            ...token,
            accessToken: refreshed.access_token,
            accessTokenExpires: Date.now() + (Number(refreshed.expires_in) || 3600) * 1000,
            refreshToken: refreshed.refresh_token || token.refreshToken,
            error: undefined,
        };
    } catch (err) {
        console.error('NextAuth: Error refreshing Google access token:', err.message);
        return { ...token, accessToken: null, error: 'RefreshAccessTokenError' };
    }
}

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            authorization: {
                params: {
                    prompt: 'consent',
                    access_type: 'offline',
                    response_type: 'code',
                    scope: 'openid email profile https://www.googleapis.com/auth/contacts.readonly https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/photoslibrary.readonly https://www.googleapis.com/auth/photoslibrary.appendonly https://www.googleapis.com/auth/photoslibrary.sharing https://www.googleapis.com/auth/photoslibrary https://www.googleapis.com/auth/photoslibrary.readonly.appcreateddata https://www.googleapis.com/auth/photospicker.mediaitems.readonly',
                },
            },
            httpOptions: {
                timeout: 15000, // Increase timeout from default 3.5s to 15s
            },
        }),
    ],
    callbacks: {
        async signIn() {
            return true;
        },
        async jwt({ token, user, account }) {
            // Initial Google sign in
            if (account?.provider === 'google' && user) {
                try {
                    let apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000';
                    if (apiUrl.includes('localhost')) apiUrl = apiUrl.replace('localhost', '127.0.0.1');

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
                        token.appToken = data.token;
                        token.avatar = data.user?.avatar;
                    } else {
                        console.error('NextAuth: Backend rejected Google Login. Status:', res.status, 'Message:', data.message);
                    }
                } catch (err) {
                    console.error('Google auth server error:', err.message);
                }

                return {
                    ...token,
                    accessToken: account.access_token || null,
                    accessTokenExpires: account.expires_at
                        ? account.expires_at * 1000
                        : Date.now() + (Number(account.expires_in) || 3600) * 1000,
                    refreshToken: account.refresh_token || token.refreshToken,
                    error: undefined,
                };
            }

            // Return current token if Google access token is still valid (with 60s buffer)
            if (
                token.accessToken &&
                token.accessTokenExpires &&
                Date.now() < token.accessTokenExpires - 60_000
            ) {
                return token;
            }

            // Token expired (or legacy session without expiry/refreshToken) -> refresh it
            return await refreshGoogleAccessToken(token);
        },
        async session({ session, token }) {
            session.appToken = token.appToken;
            session.user.avatar = token.avatar;
            session.accessToken = token.accessToken || null;
            session.error = token.error;
            return session;
        },
    },
    pages: {
        signIn: '/login',
    },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
