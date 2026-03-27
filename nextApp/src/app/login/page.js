'use client'
import { useState } from 'react'
import axios from 'axios'
import ExpensoLogo from '@/components/ExpensoLogo'

export default function page() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }
    axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, { email, password })
      .then(res => {
        setEmail('')
        setPassword('')
        if (res.status === 200)
          localStorage.setItem("token", res.data.token);
          window.location.href = '/dashboard';
      })
      .catch(err => {
        setError(err.response.data.message)
      })
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-md w-full rounded-2xl shadow-xl p-8 border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex flex-col items-center mb-8">
          <ExpensoLogo size={56} />
          <h1 className="text-2xl font-bold mt-3">Expenso</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Welcome back! Please login to continue.</p>
        </div>

        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email Address</label>
            <input type="email" onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-green-500 focus:border-green-500 outline-none transition" placeholder="name@example.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-green-500 focus:border-green-500 outline-none transition" placeholder="••••••••" />
          </div>


          {error && <p className="text-center text-red-500 mt-2">{error}</p>}

          <button
            onClick={handleSubmit}
            ype="submit"
            className="w-full bg-[#00B359] text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition duration-300"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-500">New here?</span>
          <a href="/signup" className="text-[#7030A0] font-bold hover:underline ml-1">Create an account</a>
        </div>
      </div>
    </div>
  )
}
