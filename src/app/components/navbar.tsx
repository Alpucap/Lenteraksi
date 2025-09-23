'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'


const CENTER_LINKS = [
    { href: '/', label: 'Home' },    
    { href: '/about', label: 'Tentang' },
    { href: '/donate', label: 'Donasi' },
    { href: '/contact', label: 'Kontak' },
]


export default function Navbar() {
    const pathname = usePathname()
    return (
        <header className="sticky top-0 z-50 bg-white">
            {/* Bar atas */}
            <nav className="mx-auto max-w-6xl h-14 px-4 grid grid-cols-[1fr_auto_1fr] items-center">
            {/* Left: Brand */}
            <div className="flex items-center">
                <Link href="/" className="flex items-center gap-2">
                {/* <img src="/logo.svg" alt="Lenteraksi" className="h-6 w-6" /> */}
                <span className="text-[15px] font-extrabold tracking-wide uppercase text-[#0A4DB3]">
                    Lenteraksi
                </span>
                </Link>
            </div>
    
            {/* Center: Menu (rata & jarak sama) */}
            <ul className="hidden sm:flex items-center gap-10 text-[14px]">
                {CENTER_LINKS.map(({ href, label }) => {
                const active = pathname === href
                return (
                    <li key={href}>
                    <Link
                        href={href}
                        className={[
                        'transition',
                        active ? 'font-semibold text-gray-900' : 'text-gray-800 hover:text-gray-900'
                        ].join(' ')}
                    >
                        {label}
                    </Link>
                    </li>
                )
                })}
            </ul>
    
            {/* Right: CTA */}
            <div className="flex items-center justify-end">
                <Link
                href="/auth/signup"
                className="hidden sm:inline-block rounded-md bg-[#0A4DB3] px-4 py-1.5 text-white text-[12px] font-semibold shadow-sm hover:brightness-95"
                >
                Sign Up
                </Link>
            </div>
            </nav>
    
            {/* Garis pemisah tipis seperti di mockup */}
            <div className="h-[1px] w-full bg-gray-200" />
        </header>
    )
}