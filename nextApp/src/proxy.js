import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export async function proxy(req) {
    const { pathname } = req.nextUrl;

    const nextAuthToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const credentialToken = req.cookies.get('token')?.value;

    const hasBrokenGoogleSession =
        !!nextAuthToken && (!nextAuthToken.accessToken || nextAuthToken.error === 'RefreshAccessTokenError');

    const hasValidGoogleSession =
        !!nextAuthToken && !!nextAuthToken.accessToken && nextAuthToken.error !== 'RefreshAccessTokenError';

    const isAuthed = hasValidGoogleSession || (!nextAuthToken && !!credentialToken);

    if (pathname.startsWith('/dashboard') && (!isAuthed || hasBrokenGoogleSession)) {
        const res = NextResponse.redirect(new URL('/login', req.url));
        if (hasBrokenGoogleSession) {
            res.cookies.set('token', '', { path: '/', maxAge: 0 });
        }
        return res;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*'],
};
