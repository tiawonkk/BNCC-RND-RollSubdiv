import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { BriefChecklist } from "@/components/portal";
import { MEDIA_FORMATS } from "@/lib/constants";
import type { MediaFormat } from "@/types/reqpr";

export const metadata: Metadata = {
  title: "Panduan Brief Desain | ReqPR - WEB",
  description:
    "Checklist 5 syarat brief, rujukan ukuran media standar, dan perbandingan contoh brief benar vs perlu revisi.",
};

interface MediaSpec {
  dimensions: string;
  ratioOrMode: string;
  slaLeadTime: string;
  technicalNote: string;
}

const MEDIA_FORMAT_SPECS: Record<MediaFormat, MediaSpec> = {
  "Poster Acara (A3 / 4:5)": {
    dimensions: "297×420 mm & 1080×1350 px",
    ratioOrMode: "A3 300 DPI / 4:5 RGB",
    slaLeadTime: "Min. H-5",
    technicalNote: "Sebutkan bila butuh versi cetak A3 sekaligus adaptasi 4:5.",
  },
  "Feed Instagram (4:5 / 1:1)": {
    dimensions: "1080×1350 px / 1080×1080 px",
    ratioOrMode: "4:5 atau 1:1 RGB",
    slaLeadTime: "Min. H-5",
    technicalNote: "Untuk carousel, pisahkan teks secara jelas per nomor slide.",
  },
  "Instagram Story (9:16)": {
    dimensions: "1080×1920 px",
    ratioOrMode: "9:16 Vertikal RGB",
    slaLeadTime: "Min. H-5",
    technicalNote: "Sisakan safe zone 250 px di atas & bawah untuk stiker link.",
  },
  "Spanduk / Banner (Landscape)": {
    dimensions: "300×100 cm / 400×100 cm",
    ratioOrMode: "Landscape 150 DPI CMYK",
    slaLeadTime: "Min. H-7",
    technicalNote: "Cantumkan ukuran pasti vendor cetak dan kebutuhan bleed.",
  },
  "Pengumuman Resmi (PDF / 4:5)": {
    dimensions: "A4 (210×297 mm) / 1080×1350 px",
    ratioOrMode: "PDF A4 & PNG 4:5",
    slaLeadTime: "Min. H-5",
    technicalNote: "Sertakan nomor surat, kop/logo resmi, dan tanggal berlaku.",
  },
  "Paket Publikasi Lengkap": {
    dimensions: "Feed + Story + Poster",
    ratioOrMode: "4:5, 9:16, & A3/A4",
    slaLeadTime: "Min. H-10",
    technicalNote: "Rinci seluruh format yang dibutuhkan sejak awal pengajuan.",
  },
};

export default function PanduanPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Concise Header */}
          <header className="max-w-xl">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl">
              Panduan Brief Desain
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Siapkan lima syarat utama berikut agar brief langsung di-ACC tim
              PR.
            </p>
          </header>

          {/* 1. Minimal 5-Item Checklist with Per-Item Detail Toggle */}
          <div className="mt-12">
            <BriefChecklist />
          </div>

          {/* 2. Two Closed-by-Default Reference Accordions */}
          <div className="mt-10 divide-y divide-line-subtle border-y border-line-subtle">
            {/* Accordion A: Media Dimensions & Ratios */}
            <details id="spesifikasi-ukuran" className="group">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium text-ink transition-colors duration-150 hover:text-ink-secondary [&::-webkit-details-marker]:hidden">
                <div className="flex items-baseline gap-2.5">
                  <span>Tabel Ukuran &amp; Rasio Media</span>
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {MEDIA_FORMATS.length} format
                  </span>
                </div>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="pb-6 pt-2">
                {/* Mobile List */}
                <dl className="divide-y divide-line-subtle border-t border-line-subtle md:hidden">
                  {MEDIA_FORMATS.map((format) => {
                    const spec = MEDIA_FORMAT_SPECS[format];
                    return (
                      <div key={format} className="space-y-1.5 py-3.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-sm font-medium text-ink">
                            {format}
                          </dt>
                          <span className="shrink-0 font-mono text-xs tabular-nums text-ink-muted">
                            {spec.slaLeadTime}
                          </span>
                        </div>
                        <dd className="font-mono text-xs tabular-nums text-ink-secondary">
                          {spec.dimensions} · {spec.ratioOrMode}
                        </dd>
                        <dd className="text-xs leading-relaxed text-ink-muted">
                          {spec.technicalNote}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto border-t border-line-subtle md:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line-subtle text-xs text-ink-muted">
                        <th scope="col" className="py-3 pr-4 font-medium">
                          Format Media
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Dimensi Standar
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Rasio / Mode
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          SLA
                        </th>
                        <th scope="col" className="py-3 pl-4 font-medium">
                          Catatan
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle text-xs">
                      {MEDIA_FORMATS.map((format) => {
                        const spec = MEDIA_FORMAT_SPECS[format];
                        return (
                          <tr key={format} className="align-top">
                            <td className="py-3.5 pr-4 text-sm font-medium text-ink">
                              {format}
                            </td>
                            <td className="px-4 py-3.5 font-mono tabular-nums text-ink">
                              {spec.dimensions}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-ink-secondary">
                              {spec.ratioOrMode}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-mono tabular-nums text-ink-muted">
                              {spec.slaLeadTime}
                            </td>
                            <td className="max-w-[240px] py-3.5 pl-4 leading-relaxed text-ink-secondary">
                              {spec.technicalNote}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>

            {/* Accordion B: Good vs Needs Revision Comparison */}
            <details className="group">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium text-ink transition-colors duration-150 hover:text-ink-secondary [&::-webkit-details-marker]:hidden">
                <span>Contoh Brief Benar vs Perlu Revisi</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="grid grid-cols-1 gap-8 border-t border-line-subtle pb-6 pt-5 md:grid-cols-2">
                {/* Good Brief */}
                <article className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full bg-[#15803D]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                      Brief Benar · Cepat ACC
                    </h3>
                  </div>

                  <dl className="space-y-3 border-l-2 border-[#22C55E]/40 pl-4 text-xs">
                    <div>
                      <dt className="text-ink-muted">Judul &amp; Format</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        Poster Workshop UI/UX 2026 — Poster Acara (A3 / 4:5)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Ukuran &amp; Deadline</dt>
                      <dd className="mt-0.5 font-mono tabular-nums text-ink-secondary">
                        A3 300 DPI + 1080×1350 px (4:5) · H+7 hari kerja
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Copywriting Final</dt>
                      <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                        &ldquo;Craft Design Systems · Sabtu, 12 Des 2026,
                        13.00–16.00 WIB · Auditorium Lt. 4 · Rina Wijaya ·
                        Daftar: bit.ly/ws-designsys26&rdquo;
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Aset Drive</dt>
                      <dd className="mt-0.5 font-mono text-[#166534]">
                        Izin terbuka (Anyone with link), logo SVG + foto HD
                      </dd>
                    </div>
                  </dl>
                </article>

                {/* Needs Revision Brief */}
                <article className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full bg-[#B91C1C]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                      Perlu Revisi Brief
                    </h3>
                  </div>

                  <dl className="space-y-3 border-l-2 border-[#EF4444]/40 pl-4 text-xs">
                    <div>
                      <dt className="text-ink-muted">Judul &amp; Format</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        Poster acara divisi minggu depan
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Ukuran &amp; Deadline</dt>
                      <dd className="mt-0.5 font-mono tabular-nums text-[#991B1B]">
                        &ldquo;Bebas aja&rdquo; · Besok sore (H-1)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Copywriting</dt>
                      <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                        &ldquo;Sharing session teknologi, tanggal tentatif, nama
                        pembicara &amp; link menyusul di WA.&rdquo;
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Aset Drive</dt>
                      <dd className="mt-0.5 font-mono text-[#991B1B]">
                        Tautan terkunci (Request Access), logo belum diunggah
                      </dd>
                    </div>
                  </dl>
                </article>
              </div>
            </details>
          </div>

          {/* 3. Single Primary CTA */}
          <div className="mt-12">
            <Link
              href="/request"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ink px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
            >
              Isi Form Request
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
