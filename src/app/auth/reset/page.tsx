'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ResetPage() {
  const q = useSearchParams()
  const router = useRouter()
  const account = q.get('account') || '' // hanya ditampilkan, opsional

  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!pw || !confirm) return alert('Isi password baru dan konfirmasi.')
    if (pw.length < 8) return alert('Password minimal 8 karakter.')
    if (pw !== confirm) return alert('Konfirmasi password tidak cocok.')

    setLoading(true)
    try {
      // TODO: panggil API: POST /api/auth/reset  { token, pw }
      // token biasanya dari query / path. Di mock ini kita abaikan.
      // await fetch('/api/auth/reset', { method:'POST', body: JSON.stringify({ pw, token }) })
      alert('Password berhasil direset (mock)')
      router.push('/login')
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

        {account && (
          <p className="mt-2 text-center text-xs text-gray-500">
            Reset for <span className="font-semibold">{account}</span>
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-6 grid gap-3">
          <input
            type="password"
            className="w-full text-gray-900 rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Enter New Password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          <input
            type="password"
            className="w-full text-gray-900 rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#0A4DB3]/30"
            placeholder="Confirm New Password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-md bg-[#0A4DB3] px-4 py-2.5 text-sm font-semibold text-white shadow disabled:opacity-60"
          >
            {loading ? 'Processing…' : 'Send Reset Link'}
          </button>
        </form>
      </div>
    </div>
  )
}
