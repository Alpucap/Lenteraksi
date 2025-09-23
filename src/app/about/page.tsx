// src/app/about/page.tsx
import Link from 'next/link'

export const metadata = {
  title: 'Tentang | Lenteraksi',
  description: 'Informasi tentang visi dan misi Lenteraksi serta ajakan untuk berdonasi.',
}

export default function AboutPage() {
  return (
    <div className="pb-12 bg-[#D5E1FF]">
      {/* HERO: Foto kiri, konten kanan */}
      <section className="bg-gray-100/70">
        <div className="mx-auto max-w-6xl px-0 py-8 md:py-10">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="overflow-hidden">
              <img
                src="/Anakanak.png"
                alt="Anak-anak tersenyum menerima bantuan"
                className="w-full h-60 md:h-72 object-cover rounded-4xl"
              />
            </div>

            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#0A4DB3]">
                Penampungan Anak XYZ
              </h2>
              <p className="mt-3 text-sm md:text-base text-gray-700 leading-relaxed">
                “Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor
                incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute
                irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
                pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                deserunt mollit anim id est laborum.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VISI */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h3 className="text-2xl font-bold text-[#0A4DB3] text-center">Visi</h3>

        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="text-center">
              <h4 className="font-semibold text-black">Lorem ipsum dolor sit amet</h4>
              <p className="mt-2 text-sm text-gray-600 leading-6">
                Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor
                incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MISI */}
      <section className="mx-auto max-w-6xl px-4 py-2">
        <h3 className="text-2xl font-bold text-[#0A4DB3] text-center">Misi</h3>

        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="text-center">
              <h4 className="font-semibold text-black">Lorem ipsum dolor sit amet</h4>
              <p className="mt-2 text-sm text-gray-600 leading-6">
                Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor
                incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          {/* Teks kiri */}
          <div>
            <h3 className="text-2xl md:text-3xl font-extrabold text-[#0A4DB3]">
              Ayo mulai berbagi!
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Lorem ipsum dolor sit amet, consectetur adipisicing elit.
            </p>

            <Link
              href="/donate"
              className="mt-5 inline-flex items-center rounded-full bg-[#0A4DB3] px-6 py-3 text-white font-semibold shadow-sm hover:brightness-95"
            >
              Donasi
            </Link>
          </div>

          {/* Gambar kanan */}
          <div className="justify-self-center md:justify-self-end">
            <img
              src="Truk.png"
              alt="Ilustrasi truk distribusi donasi"
              className="w-72 md:w-80 h-auto"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
