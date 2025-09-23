// src/components/Footer.tsx
export default function Footer() {
    const year = new Date().getFullYear()
    return (
      <footer className="mt-0 w-full bg-[#0A4DB3] text-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-10">
          {/* Grid 2 kolom pada desktop, 1 kolom pada mobile */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Kiri */}
            <div className="flex flex-col">
              <h3 className="text-2xl md:text-3xl font-bold">Lenteraksi</h3>
              <div className="mt-auto pt-8 text-xs md:text-sm opacity-90">
                © {year} PT Lenteraksi Indonesia
              </div>
            </div>
  
            {/* Kanan */}
            <div className="grid gap-8 text-xs md:text-sm">
              <div className="space-y-1 leading-5">
                <p>Gedung Finansia Center Lantai 5,</p>
                <p>Jl. Prof. Dr. Satrio Kav. 88,</p>
                <p>Jakarta Selatan</p>
                <p>
                  Email:{" "}
                  <a
                    href="mailto:helpdesk@lenteraksi.co.id"
                    className="underline underline-offset-2 hover:opacity-90"
                  >
                    helpdesk@lenteraksi.co.id
                  </a>
                </p>
                <p>Phone: 021-77889900</p>
              </div>
  
              <div className="space-y-1 leading-5">
                <p>Lembaga Donasi Nasional Indonesia (LDNI)</p>
                <p>Didukung oleh Kementerian Sosial RI</p>
                <p>
                  WhatsApp:{" "}
                  <a
                    href="https://wa.me/6285398765432"
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2 hover:opacity-90"
                  >
                    0853 9876 5432
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    )
  }
  