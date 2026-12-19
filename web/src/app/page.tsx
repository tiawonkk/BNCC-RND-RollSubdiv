import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  FolderDown,
  Search,
  UserCheck,
} from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { SLA_RULES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "ReqPR - WEB | Portal Satu Pintu Permintaan Desain PR",
  description:
    "Ajukan permintaan desain publikasi satu pintu tanpa login, pelajari panduan brief & SLA resmi, dan pantau status antrean Tim PR secara transparan.",
};

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "1. Cek Panduan Brief",
    description:
      "Pastikan batas waktu H-X, ukuran media, copywriting final, dan tautan aset Drive terbuka sudah siap.",
    icon: ClipboardList,
    href: "/panduan",
    linkLabel: "Lihat Panduan",
  },
  {
    number: "02",
    title: "2. Kirim Form (GForm → XLSX)",
    description:
      "Isi formulir satu pintu tanpa login. Data langsung tercatat ke XLSX Master dengan Kode Tiket unik.",
    icon: FileSpreadsheet,
    href: "/request",
    linkLabel: "Buka Formulir",
  },
  {
    number: "03",
    title: "3. Review & ACC Tim PR",
    description:
      "Tim PR memeriksa kelengkapan brief dalam target maks. 12 jam kerja lalu menugaskan PIC desainer.",
    icon: UserCheck,
    href: "/status",
    linkLabel: "Pantau Antrean",
  },
  {
    number: "04",
    title: "4. Unduh Hasil di Google Drive",
    description:
      "Saat status berubah menjadi Selesai, tautan Google Drive hasil desain final langsung tersedia di Cek Status.",
    icon: FolderDown,
    href: "/status?status=Selesai",
    linkLabel: "Lihat Hasil Selesai",
  },
] as const;

const PRE_SUBMISSION_ITEMS = [
  "Tanggal deadline publikasi yang mematuhi ketentuan SLA (H-5, H-7, atau H-10 hari kerja).",
  "Format media dan dimensi spesifik (misalnya 1080×1350 px 4:5, Story 9:16, atau cetak A3 300 DPI).",
  "Teks copywriting final (judul, jadwal, lokasi, narasumber, dan CTA) tanpa placeholder menyusul.",
  "Folder Google Drive berisi logo divisi/partner dan foto beresolusi tinggi dengan izin akses terbuka.",
  "Nama PIC, nomor WhatsApp aktif, serta email untuk notifikasi status ACC dan hasil selesai.",
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        {/* Hero Section */}
        <section
          aria-labelledby="hero-heading"
          className="border-b border-line-subtle bg-surface-1"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Primary Editorial Copy & CTAs */}
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line-subtle bg-surface-2 px-3 py-1 text-xs font-medium text-ink-secondary">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  <span>Portal Resmi Divisi Public Relations</span>
                  <span aria-hidden="true" className="text-line-strong">
                    ·
                  </span>
                  <span>Akses Pemohon Tanpa Login</span>
                </div>

                <div className="space-y-4">
                  <h1
                    id="hero-heading"
                    className="text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-ink sm:text-4xl lg:text-[42px]"
                  >
                    Portal Satu Pintu Request Desain Publikasi Tim PR.
                  </h1>
                  <p className="max-w-[60ch] text-base leading-relaxed text-ink-secondary sm:text-[17px]">
                    Gantikan permintaan desain yang tercecer di chat WhatsApp
                    atau grup divisi. Ajukan brief terstruktur tanpa perlu buat
                    akun, dapatkan Kode Tiket otomatis, dan pantau progres
                    pengerjaan hingga tautan Google Drive final siap diunduh.
                  </p>
                </div>

                {/* Primary & Secondary CTAs (1 click from / to /request) */}
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/request"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                  >
                    Buat Request Desain
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/panduan"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-2 active:scale-[0.99]"
                  >
                    <BookOpen className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                    Cara Bikin Request
                  </Link>

                  <Link
                    href="/status"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-accent transition-colors duration-150 hover:bg-accent-soft hover:text-accent-hover"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    Cek Status Permintaan
                  </Link>
                </div>
              </div>

              {/* Service Desk Ledger Card (Factual Operational Specs) */}
              <aside
                aria-label="Ringkasan standar layanan PR"
                className="rounded-2xl border border-line-subtle bg-canvas p-5 sm:p-6 lg:col-span-5"
              >
                <div className="flex items-center justify-between border-b border-line-subtle pb-3.5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Ringkasan Layanan
                  </p>
                  <span className="inline-flex items-center rounded-full border border-[#22C55E]/40 bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                    Antrean Aktif
                  </span>
                </div>

                <dl className="mt-4 divide-y divide-line-subtle text-sm">
                  <div className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                    <dt className="text-ink-secondary">Akses Pemohon</dt>
                    <dd className="text-right font-semibold text-ink">
                      Tanpa Login / Tanpa Akun
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-ink-secondary">Target Review (ACC)</dt>
                    <dd className="text-right font-mono font-semibold tabular-nums text-ink">
                      Maks. 12 Jam Kerja
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-ink-secondary">Format Kode Tiket</dt>
                    <dd className="text-right font-mono font-semibold tabular-nums text-accent">
                      REQ-YYYYMM-NNN
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-ink-secondary">Integrasi Antrean</dt>
                    <dd className="text-right font-semibold text-ink">
                      GForm → XLSX Master
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3 last:pb-0">
                    <dt className="text-ink-secondary">Pengiriman Hasil</dt>
                    <dd className="text-right font-semibold text-ink">
                      Tautan Google Drive PR
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 rounded-xl border border-line-subtle bg-surface-1 p-3.5 text-xs leading-relaxed text-ink-secondary">
                  Sudah mengajukan brief? Masukkan kode tiket di halaman{" "}
                  <Link
                    href="/status"
                    className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-hover"
                  >
                    Cek Status Permintaan
                  </Link>{" "}
                  untuk memantau progres atau melihat catatan revisi PR.
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* 4-Stage Workflow Section */}
        <section
          aria-labelledby="workflow-heading"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Alur Kerja Terstandar
            </p>
            <h2
              id="workflow-heading"
              className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-[28px]"
            >
              Empat Tahap dari Brief hingga Hasil Siap Tayang
            </h2>
            <p className="max-w-[60ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
              Setiap permintaan melalui jalur yang sama agar prioritas deadline
              terukur dan tidak ada brief yang tertinggal di percakapan pribadi.
            </p>
          </div>

          <ol className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="flex flex-col justify-between rounded-2xl border border-line-subtle bg-surface-1 p-5 transition-colors duration-150 hover:border-line-strong"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line-subtle bg-surface-2 text-accent">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-ink-muted">
                        TAHAP {step.number}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold leading-snug text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-line-subtle pt-3.5">
                    <Link
                      href={step.href}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-hover"
                    >
                      {step.linkLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Official SLA Table Section */}
        <section
          aria-labelledby="sla-heading"
          className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-8">
            <div className="flex flex-col gap-3 border-b border-line-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Standar Waktu Layanan (SLA)
                </p>
                <h2
                  id="sla-heading"
                  className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
                >
                  Ketentuan Batas Waktu Pengajuan Desain
                </h2>
                <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                  Ajukan brief sesuai batas minimal hari kerja berikut agar Tim
                  PR memiliki waktu memadai untuk review, produksi, dan revisi
                  minor sebelum jadwal tayang.
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-line-subtle bg-surface-2 px-3 py-2 text-xs font-medium text-ink-secondary">
                <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="tabular-nums">Jam Operasional: Senin–Jumat</span>
              </div>
            </div>

            {/* Mobile Stacked SLA Cards (< sm) */}
            <div className="mt-5 space-y-3 sm:hidden">
              {SLA_RULES.map((rule) => (
                <div
                  key={rule.category}
                  className="rounded-xl border border-line-subtle bg-canvas p-4"
                >
                  <h3 className="text-sm font-bold text-ink">{rule.category}</h3>
                  <dl className="mt-2.5 space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-ink-muted">Batas Minimal</dt>
                      <dd className="font-mono font-semibold tabular-nums text-ink">
                        {rule.leadTime}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-ink-muted">Target Review</dt>
                      <dd className="font-mono font-medium tabular-nums text-ink-secondary">
                        {rule.triageTarget}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            {/* Desktop & Tablet SLA Table (sm+) */}
            <div className="mt-5 hidden overflow-hidden rounded-xl border border-line-subtle sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line-subtle bg-surface-2/80 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    <th scope="col" className="px-5 py-3.5">
                      Kategori Media Publikasi
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Batas Minimal Pengajuan
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Target Respon ACC (Triage)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle bg-surface-1 text-sm">
                  {SLA_RULES.map((rule) => (
                    <tr
                      key={rule.category}
                      className="transition-colors duration-150 hover:bg-canvas/70"
                    >
                      <td className="px-5 py-4 font-semibold text-ink">
                        {rule.category}
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold tabular-nums text-accent">
                        {rule.leadTime}
                      </td>
                      <td className="px-5 py-4 font-mono tabular-nums text-ink-secondary">
                        {rule.triageTarget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Catatan: Permintaan dengan materi belum lengkap akan berstatus{" "}
              <strong className="font-semibold text-ink-secondary">
                Perlu Revisi Brief
              </strong>
              . Penghitungan waktu pengerjaan dimulai setelah brief dinyatakan{" "}
              <strong className="font-semibold text-ink-secondary">
                Diterima (ACC)
              </strong>
              .
            </p>
          </div>
        </section>

        {/* Pre-Submission Summary Section */}
        <section
          aria-labelledby="prep-heading"
          className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-1.5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Persiapan Pemohon
                </p>
                <h2
                  id="prep-heading"
                  className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
                >
                  Yang Perlu Disiapkan Sebelum Mengajukan
                </h2>
              </div>

              <ul className="space-y-2.5" role="list">
                {PRE_SUBMISSION_ITEMS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span className="max-w-[60ch]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-line-subtle bg-surface-2 p-5 sm:p-6 lg:col-span-5">
              <h3 className="text-base font-bold text-ink">
                Siap Mengajukan Permintaan Desain?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                Gunakan checklist interaktif di halaman panduan untuk memastikan
                brief lolos ACC pada pengajuan pertama, atau langsung isi
                formulir jika seluruh materi sudah final.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/request"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                >
                  Buat Request Desain Sekarang
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/panduan"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-canvas active:scale-[0.99]"
                >
                  Buka Panduan &amp; Checklist Brief
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
