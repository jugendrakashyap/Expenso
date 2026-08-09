'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import ExpensoLogo from '@/components/ExpensoLogo';
import { setToken } from '../lib/auth';

export default function SignupPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    useEffect(() => {
        if (status === 'authenticated' && session?.appToken) {
            setToken(session.appToken);
            router.replace('/dashboard');
        }
    }, [session, status, router]);

    const validate = () => {
        const e = {};
        if (!formData.name.trim()) e.name = 'Full name is required';
        if (!formData.email.trim()) e.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email';
        if (!formData.phone.trim()) e.phone = 'Phone number is required';
        else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone)) e.phone = 'Enter a valid phone number';
        if (!formData.password) e.password = 'Password is required';
        else if (formData.password.length < 6) e.password = 'Password must be at least 6 characters';
        if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password';
        else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        if (!validate()) return;
        setLoading(true);
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, formData);
            setSuccess(true);
            setTimeout(() => {
                router.replace('/login');
            }, 3000);
        } catch (err) {
            setServerError(err.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        setGoogleLoading(true);
        await signIn('google', { callbackUrl: '/dashboard' });
    };

    const field = (key, label, type = 'text', placeholder = '') => (
        <div className="w-full">
            <label className="block text-xs font-semibold mb-1.5 text-neutral-700 uppercase tracking-wider">{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                value={formData[key]}
                onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                className="w-full px-3.5 py-2.5 !bg-white !text-neutral-900 border !border-neutral-300 rounded-lg focus:!border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition placeholder:!text-neutral-400 text-sm shadow-2xs"
            />
            {errors[key] && <p className="text-red-600 text-xs mt-1">{errors[key]}</p>}
        </div>
    );

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-center py-8 px-4 sm:px-6 bg-neutral-50 text-neutral-900 font-sans">
            <div className="max-w-lg w-full rounded-2xl shadow-sm p-6 sm:p-8 border border-neutral-200 bg-white my-auto">
                <div className="flex flex-col items-center mb-6">
                    <Link href="/" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                        <ExpensoLogo size={40} />
                        <h1 className="text-2xl font-bold mt-2 text-neutral-900 tracking-tight">Expenso</h1>
                    </Link>
                    <p className="text-sm mt-1 text-neutral-500">Create your account to get started.</p>
                </div>

                {success ? (
                    <div className="text-center py-8">
                        <div className="text-5xl mb-3">🎉</div>
                        <h2 className="text-xl font-bold text-neutral-900 mb-2">Registration Successful!</h2>
                        <p className="text-sm mb-6 text-neutral-500">
                            Your account has been created. Redirecting you to login...
                        </p>
                        <Link href="/login" className="inline-block px-6 py-2.5 bg-neutral-900 text-white font-medium text-sm rounded-lg hover:bg-neutral-800 transition">
                            Go to Login
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Google Sign-Up */}
                        <button
                            onClick={handleGoogle}
                            disabled={googleLoading}
                            className="w-full flex items-center cursor-pointer justify-center gap-3 py-2.5 rounded-lg border border-neutral-300 font-medium mb-5 bg-white hover:bg-neutral-50 active:scale-[0.99] transition-all text-neutral-800 text-sm shadow-xs"
                        >
                            <svg width="18" height="18" viewBox="0 0 48 48">
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                            </svg>
                            {googleLoading ? 'Redirecting...' : 'Continue with Google'}
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex-1 h-px bg-neutral-200" />
                            <span className="text-xs text-neutral-400">or sign up with email</span>
                            <div className="flex-1 h-px bg-neutral-200" />
                        </div>

                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {field('name', 'Full Name', 'text', 'John Doe')}
                                {field('phone', 'Phone Number', 'tel', '+91 9876543210')}
                            </div>
                            {field('email', 'Email Address', 'email', 'name@example.com')}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {field('password', 'Password', 'password', '••••••••')}
                                {field('confirmPassword', 'Confirm Password', 'password', '••••••••')}
                            </div>

                            {serverError && <p className="text-red-600 text-xs text-center py-1">{serverError}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-neutral-900 text-white font-semibold py-3 rounded-lg hover:bg-neutral-800 transition shadow-sm mt-2 disabled:opacity-60 text-sm"
                            >
                                {loading ? 'Creating account...' : 'Create Account'}
                            </button>
                        </form>

                        <div className="mt-6 text-center text-xs text-neutral-500">
                            <span>Already have an account? </span>
                            <Link href="/login" className="text-neutral-900 font-semibold hover:underline">Log in</Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
