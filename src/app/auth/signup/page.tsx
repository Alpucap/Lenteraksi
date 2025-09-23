// src/app/auth/signup/page.tsx
'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function SignUpPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [loading, setLoading] = useState(false)

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm(p => ({ ...p, [k]: v }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.username || !form.email || !form.password) {
      alert('Lengkapi semua kolom.')
      return
    }
    if (form.password !== form.confirm) {
      alert('Konfirmasi password tidak cocok.')
      return
    }
    setLoading(true)
    try {
      // TODO: sambungkan ke API register
      // const res = await fetch('/api/auth/signup', { method: 'POST', body: JSON.stringify(form) })
      // ...
      alert(`Akun dibuat untuk: ${form.email} (mock)`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] grid place-items-center bg-gray-100">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow">
        <h1 className="text-center text-3xl font-extrabold tracking-wide text-[#0A4DB3]">
          Lenteraksi
        </h1>

        <form onSubmit={onSubmit} className="mt-6 grid gap-3">
          <input
            className="w-full rounded-md border text-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Username"
            value={form.username}
            onChange={e => update('username', e.target.value)}
          />
          <input
            type="email"
            className="w-full rounded-md border text-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Email"
            value={form.email}
            onChange={e => update('email', e.target.value)}
          />
          <input
            type="password"
            className="w-full rounded-md border text-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Password"
            value={form.password}
            onChange={e => update('password', e.target.value)}
          />
          <input
            type="password"
            className="w-full rounded-md border text-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="ConfirmPassword"
            value={form.confirm}
            onChange={e => update('confirm', e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-md bg-[#0A4DB3] px-4 py-2.5 text-sm font-semibold text-white shadow disabled:opacity-60"
          >
            {loading ? 'Processing…' : 'Sign Up'}
          </button>
        </form>

        {/* Divider OR */}
        <div className="my-4 flex items-center gap-3 text-xs text-gray-500">
          <div className="h-px flex-1 bg-gray-300" />
          <span>OR</span>
          <div className="h-px flex-1 bg-gray-300" />
        </div>

        {/* Google button (mock) */}
        <button
          type="button"
          onClick={() => alert('Google OAuth (mock)')}
          className="flex w-full text-gray-900 items-center justify-center gap-2 rounded-md border bg-gray-100 px-4 py-2 text-sm hover:bg-gray-200"
        >
          {/* Google “G” simple svg */}
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.6 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.6 6.1 29.1 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c10 0 19-7.3 19-20 0-1.2-.1-2.3-.4-3.5z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.3 16.2 18.8 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.6 6.1 29.1 4 24 4 16.1 4 9.2 8.5 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5 0 9.6-1.9 13.1-5.1l-6.1-5a12.4 12.4 0 01-7 2.1c-5.1 0-9.5-3.4-11.1-8l-6.5 5C9.3 39.4 16.1 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3C34.6 32.6 30.2 36 24 36c-6.6 0-12-5.4-12-12 0-1.3.2-2.6.6-3.7l-6.6-4.8C4.5 18.3 4 21.1 4 24c0 11.1 8.9 20 20 20 10 0 19-7.3 19-20 0-1.2-.1-2.3-.4-3.5z"/>
          </svg>
          Sign in with Google
        </button>

        {/* Footer links */}
        <div className="mt-4 flex justify-between text-xs font-semibold text-[#0A4DB3]">
          <Link href="/auth/forgot" className="hover:underline">
            Forgot Password
          </Link>
          <Link href="/auth/login" className="hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  )
}
