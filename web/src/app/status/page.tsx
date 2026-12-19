import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { CardSkeleton, Footer, Navbar } from "@/components/shared";
import { PublicStatusTracker } from "@/components/portal";

export const metadata: Metadata = {
  title: "Cek Status Permintaan Publik | ReqPR - WEB",
  description:
    "Pantau status antrean desain Tim PR secara transparan tanpa login menggunakan Kode Tiket, judul, nama pemohon, divisi, atau status.",
};

export default function StatusPage() {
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
                  Cek Status Permintaan
                </li>
              </ol>
            </nav>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Pelacakan Antrean Publik · Tanpa Login
                </p>
                <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl">
                  Cek Status Antrean Permintaan Desain
                </h1>
                <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
                  Cari berdasarkan Kode Tiket, judul, atau nama pemohon untuk
                  melihat progres terkini, catatan revisi brief dari Tim PR,
                  serta tautan Google Drive saat desain selesai.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <Link
                  href="/panduan"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-2"
                >
                  <BookOpen
                    className="h-4 w-4 text-ink-secondary"
                    aria-hidden="true"
                  />
                  Panduan Brief
                </Link>
                <Link
                  href="/request"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                >
                  Buat Request Desain
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Public Tracker wrapped in Suspense for safe useSearchParams prerendering */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <Suspense fallback={<CardSkeleton rows={4} />}>
            <PublicStatusTracker />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
