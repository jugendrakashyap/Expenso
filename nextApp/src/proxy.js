import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export async function proxy(req) {
    const { pathname } = req.nextUrl;

    const nextAuthToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const credentialToken = req.cookies.get('token')?.value;

    const isAuthed = !!nextAuthToken || !!credentialToken;

    // Disallow unauthenticated guests from accessing the dashboard
    if (pathname.startsWith('/dashboard') && !isAuthed) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*'],
};
