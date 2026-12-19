import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Search,
} from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { RequestForm } from "@/components/portal";
import { SLA_RULES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Buat Request Desain | ReqPR - WEB",
  description:
    "Formulir pengajuan permintaan desain publikasi satu pintu tanpa login (Mode Simulasi GForm ke XLSX Master) dengan penerbitan Kode Tiket otomatis.",
};

const QUICK_TIPS = [
  "Pastikan izin tautan Google Drive aset diatur ke 'Anyone with the link can view'.",
  "Tuliskan seluruh teks copywriting final (tanggal, jam WIB, lokasi, dan CTA).",
  "Simpan Kode Tiket (REQ-...) setelah submit untuk melacak status antrean.",
] as const;

export default function RequestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        {/* Page Header */}
        <section className="border-b border-line-subtle bg-surface-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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
                  Buat Request Desain
                </li>
              </ol>
            </nav>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Pengajuan Satu Pintu · Tanpa Login
                </p>
                <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
                  Formulir Request Desain Publikasi
                </h1>
                <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
                  Isi brief secara lengkap untuk masuk ke antrean resmi Tim PR.
                  Setelah dikirim, Anda langsung menerima Kode Tiket untuk
                  pelacakan status.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href="/panduan"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-2"
                >
                  <BookOpen
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  Cek Panduan Brief
                </Link>
                <Link
                  href="/status"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold text-accent transition-colors duration-150 hover:bg-accent-soft"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Cek Status
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Form + Concise SLA Reference Sidebar */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <RequestForm />
            </div>

            <aside
              aria-label="Rujukan cepat SLA dan tips brief"
              className="space-y-5 lg:sticky lg:top-24 lg:col-span-4"
            >
              {/* Compact SLA Summary */}
              <div className="rounded-2xl border border-line-subtle bg-surface-1 p-5">
                <div className="flex items-center gap-2 border-b border-line-subtle pb-3.5">
                  <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                  <h2 className="text-sm font-bold tracking-[-0.01em] text-ink">
                    Rujukan SLA Pengajuan
                  </h2>
                </div>

                <dl className="mt-3.5 divide-y divide-line-subtle text-xs">
                  {SLA_RULES.map((rule) => (
                    <div key={rule.category} className="py-2.5 first:pt-0 last:pb-0">
                      <dt className="font-semibold text-ink">{rule.category}</dt>
                      <dd className="mt-1 flex flex-wrap items-center justify-between gap-2 text-ink-secondary">
                        <span className="font-mono font-semibold tabular-nums text-accent">
                          {rule.leadTime}
                        </span>
                        <span className="font-mono tabular-nums text-ink-muted">
                          {rule.triageTarget}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Brief Tips Card */}
              <div className="rounded-2xl border border-line-subtle bg-surface-2 p-5">
                <h2 className="text-sm font-bold tracking-[-0.01em] text-ink">
                  Tips Agar Brief Cepat ACC
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                  {QUICK_TIPS.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-line-subtle pt-3.5">
                  <Link
                    href="/panduan"
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-hover"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Buka Checklist &amp; Contoh Brief Lengkap
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
