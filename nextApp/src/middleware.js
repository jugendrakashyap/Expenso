import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

export async function middleware(req) {
    const { pathname } = req.nextUrl;

    const nextAuthToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const credentialToken = req.cookies.get('token')?.value;

    const isAuthed = !!nextAuthToken || !!credentialToken;

    if (pathname.startsWith('/dashboard') && !isAuthed) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    if ((pathname === '/login' || pathname === '/signup') && isAuthed) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/login', '/signup'],
};
