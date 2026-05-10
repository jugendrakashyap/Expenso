'use client'
import { useState, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import ExpensoLogo from '@/components/ExpensoLogo'
import { setToken } from '../lib/auth'

export default function LoginPage() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [googleLoading, setGoogleLoading] = useState(false)

    useEffect(() => {
        // If we have an appToken from NextAuth, use it
        if (session?.appToken) {
            setToken(session.appToken)
            router.replace('/dashboard')
        }
        // If we are authenticated but have no appToken, it means Google login failed
        else if (status === 'authenticated' && !session?.appToken) {
            setError('Google login failed. Please try again or use email login.');
            setGoogleLoading(false);
        }
    }, [session, status, router])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!email || !password) return setError('Please fill in all fields')
        setLoading(true)
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, { email, password })
            setToken(res.data.token)
            router.replace('/dashboard')
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogle = async () => {
        setGoogleLoading(true)
        await signIn('google', { callbackUrl: '/dashboard' })
    }

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4 py-12 sm:p-6" style={{ background: 'var(--bg)' }}>
            <div className="max-w-md w-full rounded-[2rem] shadow-xl p-8 sm:p-10 border my-auto" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

                {/* Logo */}
                <div className="flex flex-col items-center mb-8">
                    <Link href="/" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                        <ExpensoLogo size={52} />
                        <h1 className="text-2xl font-bold mt-3 text-[color:var(--text)]">Expenso</h1>
                    </Link>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Welcome back! Please login to continue.</p>
                </div>

                {/* Google */}
                <button
                    onClick={handleGoogle}
                    disabled={googleLoading}
                    className="w-full flex items-center cursor-pointer justify-center gap-3 py-3 rounded-xl border font-medium mb-6 hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-all"
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                    <svg width="20" height="20" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    {googleLoading ? 'Redirecting...' : 'Continue with Google'}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or login with email</span>
                    <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="w-full">
                        <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:border-transparent outline-none transition placeholder:text-gray-400"
                        />
                    </div>
                    <div className="w-full">
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-semibold" style={{ color: 'var(--text)' }}>Password</label>
                            <Link href="/forgot-password" className="text-xs font-semibold text-[#7030A0] hover:underline">Forgot password?</Link>
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:border-transparent outline-none transition placeholder:text-gray-400"
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#00B359] text-white font-bold py-3.5 rounded-xl hover:bg-green-600 transition shadow-[0_4px_14px_0_rgba(0,179,89,0.39)] hover:shadow-[0_6px_20px_rgba(0,179,89,0.23)] mt-2 disabled:opacity-60"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="mt-8 text-center text-sm">
                    <span style={{ color: 'var(--text-muted)' }}>New here? </span>
                    <Link href="/signup" className="text-[#7030A0] font-bold hover:underline">Create an account</Link>
                </div>
            </div>
        </div>
    )
}
