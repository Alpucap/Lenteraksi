'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ForgotPage() {
  const [id, setId] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!id) return alert('Isi email atau username.')

    setLoading(true)
    try {
      // TODO: panggil API: POST /api/auth/forgot  { id }
      // await fetch('/api/auth/forgot', { method:'POST', body: JSON.stringify({ id }) })
      alert(`Reset link dikirim ke: ${id} (mock)`)

      // arahkan ke halaman reset (di alur nyata: user klik link dari email)
      router.push(`/auth/reset?account=${encodeURIComponent(id)}`)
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
            className="w-full text-gray-900 rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Email or Username"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-md bg-[#0A4DB3] px-4 py-2.5 text-sm font-semibold text-white shadow disabled:opacity-60"
          >
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
      </div>
    </div>
  )
}
