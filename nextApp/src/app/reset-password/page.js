'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import ExpensoLogo from '@/components/ExpensoLogo';
import { CheckCircle2 } from 'lucide-react';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (!token) setError('Invalid or missing reset token.');
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!password || !confirm) return setError('Please fill in all fields');
        if (password.length < 6) return setError('Password must be at least 6 characters');
        if (password !== confirm) return setError('Passwords do not match');
        setLoading(true);
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, { token, password });
            setSuccess(true);
            setTimeout(() => router.replace('/login'), 3000);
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
                        <h1 className="text-2xl font-bold mt-3 text-neutral-900 tracking-tight">Reset Password</h1>
                    </Link>
                    <p className="text-sm mt-1 text-center text-neutral-500">Enter your new password below.</p>
                </div>

                {success ? (
                    <div className="text-center py-6 flex flex-col items-center">
                        <CheckCircle2 size={48} className="text-emerald-500 mb-3" />
                        <h2 className="text-xl font-bold text-neutral-900 mb-2">Password reset successfully!</h2>
                        <p className="text-sm text-neutral-500">Redirecting you to login...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="w-full">
                            <label className="block text-xs font-semibold mb-1.5 text-neutral-700 uppercase tracking-wider">New Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 !bg-white !text-neutral-900 border !border-neutral-300 rounded-lg focus:!border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition placeholder:!text-neutral-400 text-sm shadow-2xs"
                            />
                        </div>
                        <div className="w-full">
                            <label className="block text-xs font-semibold mb-1.5 text-neutral-700 uppercase tracking-wider">Confirm Password</label>
                            <input
                                type="password"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 !bg-white !text-neutral-900 border !border-neutral-300 rounded-lg focus:!border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition placeholder:!text-neutral-400 text-sm shadow-2xs"
                            />
                        </div>

                        {error && <p className="text-red-600 text-xs text-center py-1">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading || !token}
                            className="w-full bg-neutral-900 text-white font-semibold py-3 rounded-lg hover:bg-neutral-800 transition shadow-sm mt-2 disabled:opacity-60 text-sm"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetPasswordForm />
        </Suspense>
    );
}
