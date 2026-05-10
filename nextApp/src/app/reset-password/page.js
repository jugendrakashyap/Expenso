'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import ExpensoLogo from '@/components/ExpensoLogo'

function ResetPasswordForm() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const token = searchParams.get('token')

    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    useEffect(() => {
        if (!token) setError('Invalid or missing reset token.')
    }, [token])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!password || !confirm) return setError('Please fill in all fields')
        if (password.length < 6) return setError('Password must be at least 6 characters')
        if (password !== confirm) return setError('Passwords do not match')
        setLoading(true)
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, { token, password })
            setSuccess(true)
            setTimeout(() => router.replace('/login'), 3000)
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4 py-12 sm:p-6" style={{ background: 'var(--bg)' }}>
            <div className="max-w-md w-full rounded-[2rem] shadow-xl p-8 sm:p-10 border my-auto" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>

                <div className="flex flex-col items-center mb-8">
                    <Link href="/" className="flex flex-col items-center hover:opacity-80 transition-opacity">
                        <ExpensoLogo size={52} />
                        <h1 className="text-2xl font-bold mt-3 text-[color:var(--text)]">Reset Password</h1>
                    </Link>
                    <p className="text-sm mt-1 text-center" style={{ color: 'var(--text-muted)' }}>Enter your new password below.</p>
                </div>

                {success ? (
                    <div className="text-center">
                        <div className="text-5xl mb-4">✅</div>
                        <p className="text-[#00B359] font-bold mb-2">Password reset successfully!</p>
                        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Redirecting you to login...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="w-full">
                            <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>New Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:border-transparent outline-none transition placeholder:text-gray-400"
                            />
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>Confirm Password</label>
                            <input
                                type="password"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00B359] focus:border-transparent outline-none transition placeholder:text-gray-400"
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading || !token}
                            className="w-full bg-[#00B359] text-white font-bold py-3.5 rounded-xl hover:bg-green-600 transition shadow-[0_4px_14px_0_rgba(0,179,89,0.39)] hover:shadow-[0_6px_20px_rgba(0,179,89,0.23)] mt-2 disabled:opacity-60"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}

export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetPasswordForm />
        </Suspense>
    )
}
