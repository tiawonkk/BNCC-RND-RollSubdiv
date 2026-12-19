import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CardSkeleton, Footer, Navbar } from "@/components/shared";
import { PublicStatusTracker } from "@/components/portal";

export const metadata: Metadata = {
  title: "Status Permintaan | ReqPR - WEB",
  description:
    "Pantau status antrean desain Tim PR secara publik tanpa login menggunakan kode tiket, judul, divisi, atau status.",
};

export default function StatusPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Minimal Header */}
          <header className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl">
                Status Permintaan
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Lacak progres tiket desain PR secara publik tanpa login.
              </p>
            </div>

            <Link
              href="/request"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
            >
              <span>Buat Request</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </header>

          <Suspense fallback={<CardSkeleton rows={4} />}>
            <PublicStatusTracker />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
