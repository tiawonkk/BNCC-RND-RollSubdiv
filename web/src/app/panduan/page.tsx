import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Search,
  XCircle,
} from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { BriefChecklist } from "@/components/portal";
import { MEDIA_FORMATS } from "@/lib/constants";
import type { MediaFormat } from "@/types/reqpr";

export const metadata: Metadata = {
  title: "Panduan Cara Bikin Request | ReqPR - WEB",
  description:
    "Panduan lengkap kelengkapan brief desain, checklist 5 syarat wajib, standar ukuran media, serta contoh brief cepat ACC versus brief bermasalah.",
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
    ratioOrMode: "A3 (300 DPI CMYK) / 4:5 RGB",
    slaLeadTime: "Min. H-5 hari kerja",
    technicalNote:
      "Sebutkan apakah butuh versi cetak A3 sekaligus adaptasi digital 4:5 untuk Instagram.",
  },
  "Feed Instagram (4:5 / 1:1)": {
    dimensions: "1080×1350 px atau 1080×1080 px",
    ratioOrMode: "4:5 (disarankan) / 1:1 RGB",
    slaLeadTime: "Min. H-5 hari kerja",
    technicalNote:
      "Untuk carousel, pisahkan teks secara jelas per nomor slide (Slide 1 s.d. Slide N).",
  },
  "Instagram Story (9:16)": {
    dimensions: "1080×1920 px",
    ratioOrMode: "9:16 Vertikal RGB",
    slaLeadTime: "Min. H-5 hari kerja",
    technicalNote:
      "Sisakan area aman (safe zone) 250 px di atas & bawah agar teks tidak tertutup stiker tautan.",
  },
  "Spanduk / Banner (Landscape)": {
    dimensions: "300×100 cm / 400×100 cm",
    ratioOrMode: "Landscape 150 DPI CMYK",
    slaLeadTime: "Min. H-7 hari kerja",
    technicalNote:
      "Tulis ukuran pasti dari vendor percetakan dan cantumkan kebutuhan mata ayam / bleed.",
  },
  "Pengumuman Resmi (PDF / 4:5)": {
    dimensions: "210×297 mm (A4) / 1080×1350 px",
    ratioOrMode: "PDF A4 & PNG 4:5",
    slaLeadTime: "Min. H-5 hari kerja",
    technicalNote:
      "Sertakan nomor surat, kop/logo organisasi resmi, dan tanggal berlaku jika bersifat formal.",
  },
  "Paket Publikasi Lengkap": {
    dimensions: "Multi-format (Feed + Story + Poster)",
    ratioOrMode: "4:5, 9:16, & A3/A4",
    slaLeadTime: "Min. H-10 hari kerja",
    technicalNote:
      "Rinci seluruh deliverable yang dibutuhkan sejak awal agar konsistensi key visual terjaga.",
  },
};

export default function PanduanPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        {/* Page Header */}
        <section className="border-b border-line-subtle bg-surface-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <li>
                  <Link href="/" className="transition-colors hover:text-ink">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="text-ink">
                  Panduan Cara Bikin Request
                </li>
              </ol>
            </nav>

            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2.5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Standar Brief Divisi PR
                </p>
                <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl lg:text-[36px]">
                  Panduan Cara Bikin Request Desain
                </h1>
                <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
                  Brief yang lengkap sejak awal mencegah revisi bolak-balik dan
                  mempercepat status <strong>Diterima (ACC)</strong>. Periksa
                  daftar kesiapan, rujukan ukuran standar, serta perbandingan
                  brief sebelum mengirim formulir.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <Link
                  href="/request"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                >
                  Isi Form Request Sekarang
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
          {/* 1. Interactive 5-Requirement Readiness Checklist */}
          <BriefChecklist />

          {/* 2. Standard Dimensions & Aspect Ratio Table for ALL MEDIA_FORMATS */}
          <section
            id="spesifikasi-ukuran"
            aria-labelledby="specs-heading"
            className="rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-7"
          >
            <div className="space-y-1.5 border-b border-line-subtle pb-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Rujukan Teknis Media
              </p>
              <h2
                id="specs-heading"
                className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
              >
                Tabel Spesifikasi Ukuran &amp; Rasio Standar
              </h2>
              <p className="max-w-[64ch] text-sm leading-relaxed text-ink-secondary">
                Gunakan spesifikasi baku berikut saat mengisi kolom{" "}
                <em>Format Media</em> dan <em>Catatan Ukuran</em> di formulir
                permintaan.
              </p>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="mt-5 space-y-3 md:hidden">
              {MEDIA_FORMATS.map((format) => {
                const spec = MEDIA_FORMAT_SPECS[format];
                return (
                  <article
                    key={format}
                    className="rounded-xl border border-line-subtle bg-canvas p-4"
                  >
                    <h3 className="text-sm font-bold text-ink">{format}</h3>
                    <dl className="mt-2.5 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="text-ink-muted">Ukuran Standar</dt>
                        <dd className="font-mono font-semibold tabular-nums text-ink">
                          {spec.dimensions}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="text-ink-muted">Rasio / Mode</dt>
                        <dd className="font-mono text-ink-secondary">
                          {spec.ratioOrMode}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <dt className="text-ink-muted">Minimal SLA</dt>
                        <dd className="font-mono font-semibold tabular-nums text-accent">
                          {spec.slaLeadTime}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2.5 border-t border-line-subtle pt-2.5 text-xs leading-relaxed text-ink-secondary">
                      {spec.technicalNote}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table (md+) */}
            <div className="mt-5 hidden overflow-hidden rounded-xl border border-line-subtle md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line-subtle bg-surface-2/80 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <th scope="col" className="px-4 py-3.5">
                        Format Media
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Ukuran / Dimensi Standar
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Rasio &amp; Mode Warna
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Minimal SLA
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Catatan Teknis
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-subtle bg-surface-1 text-sm">
                    {MEDIA_FORMATS.map((format) => {
                      const spec = MEDIA_FORMAT_SPECS[format];
                      return (
                        <tr
                          key={format}
                          className="align-top transition-colors duration-150 hover:bg-canvas/70"
                        >
                          <td className="px-4 py-3.5 font-semibold text-ink">
                            {format}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-ink">
                            {spec.dimensions}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-ink-secondary">
                            {spec.ratioOrMode}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-accent">
                            {spec.slaLeadTime}
                          </td>
                          <td className="max-w-[280px] px-4 py-3.5 text-xs leading-relaxed text-ink-secondary">
                            {spec.technicalNote}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 3. Side-by-Side Comparison: Good Brief vs Problematic Brief */}
          <section aria-labelledby="comparison-heading" className="space-y-5">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Studi Kasus Kelengkapan
              </p>
              <h2
                id="comparison-heading"
                className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
              >
                Perbandingan Contoh Brief Lengkap vs Bermasalah
              </h2>
              <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                Pelajari perbedaan nyata antara brief yang langsung di-ACC dalam
                satu kali tinjauan versus brief yang terpaksa dikembalikan
                dengan status <strong>Perlu Revisi Brief</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Good Example Card */}
              <article className="flex flex-col rounded-2xl border border-[#22C55E]/40 bg-surface-1 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-5 w-5 text-[#15803D]"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-bold text-ink">
                      Contoh Brief Lengkap (Cepat ACC)
                    </h3>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-[#22C55E]/40 bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                    Lolos Review &lt; 12 Jam
                  </span>
                </div>

                <dl className="mt-4 space-y-3 rounded-xl border border-line-subtle bg-canvas p-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Judul &amp; Format
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      Poster Workshop UI/UX Design Systems 2026 — Poster Acara
                      (A3 / 4:5)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Ukuran &amp; Deadline
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs tabular-nums text-ink-secondary">
                      A3 cetak (300 DPI CMYK) + 1080×1350 px (4:5) · Deadline
                      H+7 hari kerja
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Copywriting Final
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                      &ldquo;Headline: Craft Design Systems That Scale |
                      Tanggal: Sabtu, 12 Des 2026, 13.00–16.00 WIB | Lokasi:
                      Auditorium Lt. 4 | Pembicara: Rina Wijaya (Design Lead) |
                      CTA: Daftar di bit.ly/ws-designsys26&rdquo;
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Tautan Aset Drive
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#166534]">
                      drive.google.com/drive/folders/1AssetWorkshop... (Akses:
                      Anyone with the link can view — berisi logo SVG &amp; foto
                      pembicara 3000 px)
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 space-y-2 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Mengapa langsung di-ACC:
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                      <span>
                        Seluruh informasi inti final tanpa perlu konfirmasi
                        ulang lewat WhatsApp.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                      <span>
                        Memenuhi SLA minimal H-5 dengan spesifikasi cetak &amp;
                        digital eksplisit.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                      <span>
                        Folder aset Drive dapat langsung dibuka desainer begitu
                        tiket ditugaskan.
                      </span>
                    </li>
                  </ul>
                </div>
              </article>

              {/* Bad Example Card */}
              <article className="flex flex-col rounded-2xl border border-[#EF4444]/40 bg-surface-1 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <XCircle
                      className="h-5 w-5 text-[#B91C1C]"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-bold text-ink">
                      Contoh Brief Bermasalah (Memicu Revisi)
                    </h3>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-[#EF4444]/40 bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-semibold text-[#991B1B]">
                    Perlu Revisi Brief
                  </span>
                </div>

                <dl className="mt-4 space-y-3 rounded-xl border border-[#EF4444]/25 bg-[#FEF2F2]/50 p-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Judul &amp; Format
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      Poster acara divisi minggu depan — Poster Acara (A3 / 4:5)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Ukuran &amp; Deadline
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs tabular-nums text-[#991B1B]">
                      &ldquo;Bebas sesuai standar PR aja&rdquo; · Deadline besok
                      sore (H-1)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Copywriting
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                      &ldquo;Acara sharing session teknologi, tanggal masih
                      tentatif, nama pembicara dan link pendaftaran menyusul
                      nanti dikirim via chat WA ya kak.&rdquo;
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Tautan Aset Drive
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#991B1B]">
                      Tautan terkunci (Request Access) &amp; logo sponsor belum
                      diunggah.
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 space-y-2 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                    Alasan tertahan di status Revisi Brief:
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                    <li className="flex items-start gap-2">
                      <XCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                      <span>
                        Copywriting belum final (&ldquo;menyusul di WA&rdquo;)
                        sehingga desainer tidak dapat menyusun hierarki teks.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                      <span>
                        Melanggar SLA H-5 tanpa dimensi media yang jelas (apakah
                        cetak A3, feed 4:5, atau story 9:16).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                      <span>
                        Tautan Google Drive terkunci menghambat produksi dan
                        memaksa komunikasi ulang.
                      </span>
                    </li>
                  </ul>
                </div>
              </article>
            </div>
          </section>

          {/* 4. Clear Bottom CTA */}
          <section
            aria-label="Lanjut ke formulir pengajuan"
            className="flex flex-col gap-4 rounded-2xl border border-line-subtle bg-surface-2 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl">
                Materi Brief Sudah Lengkap?
              </h2>
              <p className="max-w-[56ch] text-sm leading-relaxed text-ink-secondary">
                Langsung ajukan permintaan tanpa login untuk mendapatkan Kode
                Tiket otomatis yang terhubung ke antrean Tim PR.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href="/request"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
              >
                Isi Form Request Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/status"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-canvas active:scale-[0.99]"
              >
                <Search className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                Cek Status Antrean
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
