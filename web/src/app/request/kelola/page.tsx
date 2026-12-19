import { Suspense } from "react";
import type { Metadata } from "next";
import { CardSkeleton, Footer, Navbar } from "@/components/shared";
import { ManageTicketClient } from "@/components/portal";

export const metadata: Metadata = {
  title: "Kelola & Revisi Tiket | ReqPR - WEB",
  description:
    "Edit brief, kirim ulang revisi, atau batalkan permintaan desain secara mandiri tanpa login menggunakan tautan akses pribadi dari email.",
};

export default function ManageTicketPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <Suspense fallback={<CardSkeleton rows={3} />}>
            <ManageTicketClient />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
