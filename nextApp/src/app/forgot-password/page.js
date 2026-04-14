'use client'
import { useState } from 'react'
import axios from 'axios'
import ExpensoLogo from '@/components/ExpensoLogo'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [sent, setSent] = useState(false)

    const inputStyle = {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: '1px solid var(--border)', background: 'var(--input-bg)',
        color: 'var(--text)', fontSize: '14px', outline: 'none',
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!email) return setError('Please enter your email')
        setLoading(true)
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, { email })
            setMessage(res.data.message)
            setSent(true)
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ flex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', background: 'var(--bg)' }}>
            <div style={{ width: '100%', maxWidth: '420px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '40px 36px', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
                    <ExpensoLogo size={52} />
                    <h1 style={{ fontSize: '20px', fontWeight: 700, marginTop: '12px', color: 'var(--text)' }}>Forgot Password</h1>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'center' }}>
                        Enter your email and we'll send you a reset link.
                    </p>
                </div>

                {sent ? (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '40px', marginBottom: '12px' }}>📧</div>
                        <p style={{ color: '#00B359', fontWeight: 600, marginBottom: '8px' }}>{message}</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Check your inbox and click the link to reset your password.</p>
                        <a href="/login" style={{ display: 'inline-block', marginTop: '24px', color: '#7030A0', fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}>
                            ← Back to Login
                        </a>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--text)', marginBottom: '6px' }}>Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                style={inputStyle}
                                onFocus={e => e.target.style.borderColor = '#00B359'}
                                onBlur={e => e.target.style.borderColor = 'var(--border)'}
                            />
                        </div>

                        {error && <p style={{ color: '#ef4444', fontSize: '13px', textAlign: 'center' }}>{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#00B359', color: '#fff', fontWeight: 600, fontSize: '15px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
                        >
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>

                        <a href="/login" style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', textDecoration: 'none' }}>
                            ← Back to Login
                        </a>
                    </form>
                )}
            </div>
        </div>
    )
}
