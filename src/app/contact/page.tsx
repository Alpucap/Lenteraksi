// src/app/contact/page.tsx
export const metadata = {
    title: 'Kontak | Lenteraksi',
    description: 'Hubungi Lenteraksi via telepon, email, atau media sosial.',
  }
  
  export default function ContactPage() {
    return (
      <div className="bg-[#F3F4F6]">
        {/* HERO: teks kiri, gambar kanan */}
        <section className="bg-gray">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid md:grid-cols-2 gap-6 items-center">
              {/* Teks kiri */}
              <div className="py-10 md:py-12">
                <h1 className="text-3xl md:text-4xl font-extrabold text-[#0A4DB3]">
                  Kontak Kami
                </h1>
                <p className="mt-3 text-gray-600 max-w-prose">
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua.
                </p>
              </div>
  
              {/* Gambar kanan: menempel tepi kanan + rounded kiri */}
              <div className="relative md:ml-6 md:py-4">
                <img
                  src="/CustomerService.png"
                  alt="Tim dukungan Lenteraksi"
                  className="w-full h-56 md:h-72 object-cover rounded-3xl"
                />
              </div>
            </div>
          </div>
        </section>
  
        {/* Kartu informasi */}
        <section className="mx-auto max-w-6xl px-4 py-8 md:py-10">
          <div className="grid gap-5 md:grid-cols-3">
            {/* Telepon */}
            <div className="rounded-md bg-gray-200/80 p-6">
              <div className="flex items-center gap-2 text-gray-700 font-semibold">
                {/* phone icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M6.6 10.8a15.4 15.4 0 006.6 6.6l2.2-2.2a1 1 0 011.1-.2 11.6 11.6 0 003.6.6 1 1 0 011 1v3.7a1 1 0 01-1 1A17.1 17.1 0 013 5a1 1 0 011-1h3.8a1 1 0 011 1 11.7 11.7 0 00.6 3.6 1 1 0 01-.2 1.1L6.6 10.8z" fill="currentColor"/>
                </svg>
                Nomor kami
              </div>
              <div className="mt-4 space-y-2 text-gray-700">
                <p>+62 000 0000 0000</p>
                <p>+62 000 0000 1111</p>
              </div>
            </div>
  
            {/* Email */}
            <div className="rounded-md bg-gray-200/80 p-6">
              <div className="flex items-center gap-2 text-gray-700 font-semibold">
                {/* mail icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 6h18v12H3V6zm9 6L3 6m18 0l-9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Email kami
              </div>
              <div className="mt-4 space-y-2 text-gray-700 font-semibold">
                <a href="mailto:lenteraksi@gmail.com" className="block hover:underline">Lenteraksi@gmail.com</a>
                <a href="mailto:penampunganA@gmail.com" className="block hover:underline">penampunganA@gmail.com</a>
              </div>
            </div>
  
            {/* Sosial */}
            <div className="rounded-md bg-gray-200/80 p-6">
              <div className="flex items-center gap-2 text-gray-700 font-semibold">
                {/* camera/insta icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="16.5" cy="7.5" r="1" fill="currentColor"/>
                </svg>
                Sosial media kami
              </div>
              <div className="mt-4 space-y-2 text-gray-700 font-semibold">
                <p>@Lenteraksi</p>
                <p>@PenampungXYZ</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }
  