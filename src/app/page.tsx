import Link from 'next/link'
import DonationCard from './components/donationcard'

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section
        className="relative isolate"
        aria-label="Lenteraksi Hero"
      >
        {/* gambar latar */}
        <div
          className="relative h-[68vh] min-h-[460px] w-full bg-center bg-cover"
          style={{
            backgroundImage: "url('/HomeBackground.png')"
          }}
        >
          {/* overlay gelap tipis */}
          <div className="absolute inset-0 bg-black/30" />

          {/* konten */}
          <div className="relative z-10 mx-auto max-w-6xl h-full px-4 flex items-center justify-center text-center">
            <div>
              <p className="text-xs md:text-sm font-semibold tracking-wide text-white/90">
                MARI BERAKSI BERSAMA LENTERAKSI
              </p>

              <h1 className="mt-3 font-extrabold leading-[1.1] text-white uppercase
                             text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
                Dari Cahaya Kecil <br className="hidden md:block" />
                Lahir Perubahan <br className="hidden md:block" />
                Besar
              </h1>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/donate"
                  className="rounded-md bg-[#0A4DB3] px-5 py-2.5 text-white text-sm font-semibold shadow-sm hover:brightness-95"
                >
                  Donasi Sekarang
                </Link>
                <Link
                  href="/about"
                  className="rounded-md border px-5 py-2.5 text-sm font-semibold text-white/95 border-white/70 hover:bg-white/10"
                >
                  Tentang Kami
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
