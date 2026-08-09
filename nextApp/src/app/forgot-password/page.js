'use client';

import { useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import ExpensoLogo from '@/components/ExpensoLogo';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email) return setError('Please enter your email');
        setLoading(true);
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, { email });
            setMessage(res.data.message);
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4 py-12 sm:p-6 bg-neutral-50 text-neutral-900 font-sans">
            <div className="max-w-md w-full rounded-2xl shadow-sm p-8 sm:p-10 border border-neutral-200 bg-white my-auto">
                <div className="flex flex-col items-center mb-8">
                    <Link href="/" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                        <ExpensoLogo size={44} />
                        <h1 className="text-2xl font-bold mt-3 text-neutral-900 tracking-tight">Forgot Password</h1>
                    </Link>
                    <p className="text-sm mt-1 text-center text-neutral-500">
                        Enter your email and we&apos;ll send you a reset link.
                    </p>
                </div>

                {sent ? (
                    <div className="text-center">
                        <div className="text-5xl mb-4">📧</div>
                        <p className="text-neutral-900 font-bold mb-2">{message}</p>
                        <p className="text-sm text-neutral-500">Check your inbox and click the link to reset your password.</p>
                        <Link href="/login" className="inline-block mt-6 text-neutral-900 font-semibold text-sm hover:underline">
                            ← Back to Login
                        </Link>
                    </div>
                ) : (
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

                        {error && <p className="text-red-600 text-xs text-center py-1">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-neutral-900 text-white font-semibold py-3 rounded-lg hover:bg-neutral-800 transition shadow-sm mt-2 disabled:opacity-60 text-sm"
                        >
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>

                        <div className="mt-6 text-center text-xs text-neutral-500">
                            <Link href="/login" className="text-xs text-neutral-600 hover:text-neutral-900 hover:underline">
                                ← Back to Login
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
