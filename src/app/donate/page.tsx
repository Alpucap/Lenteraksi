// src/app/donate/page.tsx
'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type Recipient = { id: number; name: string; type: 'individual'|'organization'; verified: boolean }
const MOCK_RECIPIENTS: Recipient[] = [
  { id: 101, name: 'Panti Asuhan Harapan', type: 'organization', verified: true },
  { id: 102, name: 'Penampungan Anak XYZ', type: 'organization', verified: true },
  { id: 103, name: 'Bapak Ahmad (RT 04)',  type: 'individual',   verified: false },
]
const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Transfer Bank (VA)' },
  { value: 'e_wallet',      label: 'E-Wallet' },
  { value: 'credit_card',   label: 'Kartu' },
] as const

const fmtIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0)

export default function DonatePage() {
  const router = useRouter()
  const [recipient, setRecipient] = useState<number | ''>('')
  const [search, setSearch]       = useState('')
  const [amountRaw, setAmountRaw] = useState('')
  const [payment, setPayment]     = useState<(typeof PAYMENT_METHODS)[number]['value']>('bank_transfer')
  const [anonymous, setAnonymous] = useState(false)
  const [notes, setNotes]         = useState('')
  const [agree, setAgree]         = useState(false)
  const [loading, setLoading]     = useState(false)

  const list = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return MOCK_RECIPIENTS
    return MOCK_RECIPIENTS.filter(r => r.name.toLowerCase().includes(q))
  }, [search])

  const amount = useMemo(() => Number((amountRaw.replace(/[^\d]/g, '')) || 0), [amountRaw])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (amount <= 0) return alert('Nominal donasi harus lebih dari 0.')
    if (!agree)       return alert('Harap setujui Syarat & Ketentuan.')
    setLoading(true)
    try {
      const code = `DN${new Date().getFullYear().toString().slice(-2)}${Math.floor(100000 + Math.random()*900000)}`
      router.push(`/donations/${code}?amount=${amount}&pm=${payment}`)
    } finally { setLoading(false) }
  }

  return (
    <section className="py-10 bg-gray">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <header className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-[#0042AB] text-brand">Donasi Uang</h1>
                <p className="text-gray-600 mt-1">
                    Mari kembali dukung anak-anak di Penampungan Anak xyz. 
                    Donasi yang Anda berikan hari ini adalah langkah nyata untuk memastikan masa depan cerah bagi mereka. 
                    Mari bersama-sama wujudkan harapan anak-anak Indonesia. 
                    Karena setiap anak adalah harapan kita semua.
                </p>
            </header>

            <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-[2fr_1fr]">
                {/* KIRI */}
                <div className="grid gap-5">
                {/* Penerima */}
                <div>
                    <label className="text-sm text-[#616161] font-medium">Pilih Penerima (opsional)</label>
                    <div className="mt-2 rounded-xl border p-3 bg-white">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari penerima…"
                        className="w-full text-[#616161] rounded-md border px-3 py-2 text-sm bg-white"
                    />
                    <div className="mt-3 grid gap-2 max-h-48 overflow-auto">
                        {list.map((r) => (
                        <button
                            key={r.id}
                            type="button"
                            onClick={() => setRecipient(r.id)}
                            className={[
                            'flex items-center text-[#616161] justify-between rounded-md border px-3 py-2 text-left bg-surface/60 hover:bg-surface',
                            recipient === r.id ? 'border-brand ring-1 ring-brand/50' : 'border-gray-300'
                            ].join(' ')}
                        >
                            <div>
                            <div className="text-sm font-medium">{r.name}</div>
                            <div className="text-xs text-gray-600 capitalize">{r.type}</div>
                            </div>
                            {r.verified && (
                            <span className="text-xs rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5">Terverifikasi</span>
                            )}
                        </button>
                        ))}
                        {list.length === 0 && <div className="text-sm text-gray-500">Tidak ada penerima cocok.</div>}
                    </div>
                    <p className="mt-2 text-xs text-gray-500">Jika tidak memilih, donasi akan masuk kategori umum.</p>
                    </div>
                </div>

                {/* Nominal */}
                <div>
                    <label className="text-sm text-[#616161] font-medium">Nominal Donasi</label>
                    <div className="mt-2 flex items-center gap-3">
                    <div className="relative flex-1">
                        <input
                        inputMode="numeric"
                        value={amountRaw}
                        onChange={(e) => setAmountRaw(e.target.value)}
                        placeholder="Contoh: 100000"
                        className="w-full rounded-md text-[#616161] border px-3 py-2 text-sm pr-24 bg-white"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                        {fmtIDR(amount)}
                        </span>
                    </div>
                    <div className="hidden text-[#616161] sm:flex gap-2">
                        {[50000, 100000, 250000].map(v => (
                        <button key={v} type="button" onClick={() => setAmountRaw(String(v))}
                                className="rounded-md border px-3 py-1.5 text-xs bg-surface hover:bg-surface/80">
                            {fmtIDR(v)}
                        </button>
                        ))}
                    </div>
                    </div>
                </div>

                {/* Metode bayar */}
                <div>
                    <span className="text-sm text-[#616161] font-medium">Metode Pembayaran</span>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {PAYMENT_METHODS.map(m => (
                        <label key={m.value}
                        className={[
                            'cursor-pointer rounded-md border px-3 py-2 text-sm text-gray-800 bg-surface hover:bg-surface/80',
                            payment === m.value ? 'border-brand ring-1 ring-brand/50' : 'border-gray-300'
                        ].join(' ')}>
                        <input type="radio" name="payment" value={m.value}
                                checked={payment === m.value} onChange={() => setPayment(m.value)} className="mr-2" />
                        {m.label}
                        </label>
                    ))}
                    </div>
                </div>

                {/* Opsi & catatan */}
                <div className="grid gap-3">
                    <label className="inline-flex text-[#616161] items-center gap-2 text-sm">
                    <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                    Donasi sebagai anonim
                    </label>
                    <div>
                    <label className="text-sm text-[#616161] font-medium">Catatan (opsional)</label>
                    <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                                placeholder="Pesan untuk penerima…" className="mt-2 w-full text-[#616161] rounded-md border px-3 py-2 text-sm bg-white" />
                    </div>
                    <label className="inline-flex text-[#616161] items-center gap-2 text-sm">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                    Saya setuju dengan <Link href="/terms" className="underline text-brand">Syarat & Ketentuan</Link>
                    </label>
                </div>
                </div>

                {/* KANAN: Ringkasan */}
                <aside className="h-max rounded-xl border p-4 bg-white">
                <h2 className="font-semibold text-[#616161] text-brand">Ringkasan</h2>
                <div className="mt-3 grid gap-2 text-sm">
                    <div className="flex justify-between text-[#616161]"><span>Penerima</span>
                    <span className="text-gray-700">
                        {recipient ? MOCK_RECIPIENTS.find(r => r.id === recipient)?.name : 'Donasi Umum'}
                    </span>
                    </div>
                    <div className="flex justify-between text-[#616161]"><span>Nominal</span><span className="font-semibold">{fmtIDR(amount)}</span></div>
                    <div className="flex justify-between text-[#616161]"><span>Metode</span><span className="capitalize">{payment.replace('_',' ')}</span></div>
                    <div className="flex justify-between text-[#616161]"><span>Anonim</span><span>{anonymous ? 'Ya' : 'Tidak'}</span></div>
                </div>

                <button type="submit" disabled={loading}
                        className="mt-5 w-full rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-[#616161] shadow disabled:opacity-60">
                    {loading ? 'Memproses…' : 'Buat Donasi'}
                </button>

                <p className="mt-3 text-xs text-gray-500">Setelah dibuat, kamu akan diarahkan ke halaman pembayaran & pelacakan status.</p>
                </aside>
            </form>
        </div>
    </section>
  )
}
