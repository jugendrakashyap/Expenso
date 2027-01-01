'use client';

import { useState, useEffect } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import ExpensoLogo from '@/components/ExpensoLogo';
import { removeToken, setToken } from '../lib/auth';

export default function LoginPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    useEffect(() => {
        if (status === 'authenticated' && (session?.error === 'RefreshAccessTokenError' || !session?.accessToken)) {
            removeToken();
            document.cookie = 'token=; path=/; max-age=0';
            setError('Your Google session expired. Please sign in with Google again to sync Contacts, Calendar, and Drive.');
            signOut({ redirect: false });
            setGoogleLoading(false);
            return;
        }

        if (session?.appToken && session?.accessToken) {
            setToken(session.appToken);
            router.replace('/dashboard');
        } else if (status === 'authenticated' && !session?.appToken) {
            setError('Google login failed. Please try again or use email login.');
            setGoogleLoading(false);
        }
    }, [session, status, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email || !password) return setError('Please fill in all fields');
        setLoading(true);
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, { email, password });
            setToken(res.data.token);
            router.replace('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        setGoogleLoading(true);
        await signIn('google', { callbackUrl: '/dashboard' });
    };

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4 py-12 sm:p-6 bg-neutral-50 text-neutral-900 font-sans">
            <div className="max-w-md w-full rounded-2xl shadow-sm p-8 sm:p-10 border border-neutral-200 bg-white my-auto">
                {/* Logo */}
                <div className="flex flex-col items-center mb-8">
                    <Link href="/" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                        <ExpensoLogo size={44} />
                        <h1 className="text-2xl font-bold mt-3 text-neutral-900 tracking-tight">Expenso</h1>
                    </Link>
                    <p className="text-sm mt-1 text-neutral-500">Welcome back! Please login to continue.</p>
                </div>

                {/* Google Sign-in */}
                <button
                    onClick={handleGoogle}
                    disabled={googleLoading}
                    className="w-full flex items-center cursor-pointer justify-center gap-3 py-3 rounded-lg border border-neutral-300 font-medium mb-6 bg-white hover:bg-neutral-50 active:scale-[0.99] transition-all text-neutral-800 text-sm shadow-xs"
                >
                    <svg width="18" height="18" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    {googleLoading ? 'Redirecting...' : 'Continue with Google'}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1 h-px bg-neutral-200" />
                    <span className="text-xs text-neutral-400">or login with email</span>
                    <div className="flex-1 h-px bg-neutral-200" />
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="w-full">
                        <label className="block text-xs font-semibold mb-1.5 text-neutral-700 uppercase tracking-wider">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full px-3.5 py-2.5 !bg-white !text-neutral-900 border !border-neutral-300 rounded-lg focus:!border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition placeholder:!text-neutral-400 text-sm shadow-2xs"
                        />
                    </div>
                    <div className="w-full">
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">Password</label>
                            <Link href="/forgot-password" className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline">Forgot password?</Link>
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 !bg-white !text-neutral-900 border !border-neutral-300 rounded-lg focus:!border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition placeholder:!text-neutral-400 text-sm shadow-2xs"
                        />
                    </div>

                    {error && <p className="text-red-600 text-xs text-center py-1">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-neutral-900 text-white font-semibold py-3 rounded-lg hover:bg-neutral-800 transition shadow-sm mt-2 disabled:opacity-60 text-sm"
                    >
                        {loading ? 'Logging in...' : 'Sign in'}
                    </button>
                </form>

                <div className="mt-8 text-center text-xs text-neutral-500">
                    <span>New to Expenso? </span>
                    <Link href="/signup" className="text-neutral-900 font-semibold hover:underline">Create an account</Link>
                </div>
            </div>
        </div>
    );
}
