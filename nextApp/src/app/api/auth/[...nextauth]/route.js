import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import dns from 'dns';

// Fix for Node.js 18+ IPv6 DNS resolution timeouts with Google APIs
dns.setDefaultResultOrder('ipv4first');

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
                    scope: 'openid email profile https://www.googleapis.com/auth/contacts.readonly https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/photoslibrary.readonly https://www.googleapis.com/auth/photoslibrary.appendonly https://www.googleapis.com/auth/photoslibrary.sharing https://www.googleapis.com/auth/photoslibrary https://www.googleapis.com/auth/photoslibrary.readonly.appcreateddata https://www.googleapis.com/auth/photospicker.mediaitems.readonly'
                },
            },
            httpOptions: {
                timeout: 15000, // Increase timeout from default 3.5s to 15s
            }
        }),
    ],
    callbacks: {
        async signIn({ user, account }) {
            // Simply allow Google sign in
            return true;
        },
        async jwt({ token, user, account }) {
            // Initial sign in: `user` and `account` are only defined on the first call right after login
            if (account?.provider === 'google' && user) {
                try {
                    // Use 127.0.0.1 to avoid Node.js IPv6 localhost resolution bugs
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
                
                if (account?.access_token) {
                    token.accessToken = account.access_token;
                }
            }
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
