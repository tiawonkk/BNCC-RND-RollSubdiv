import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/shared";
import { RequestForm } from "@/components/portal";

export const metadata: Metadata = {
  title: "Buat Request Desain | ReqPR - WEB",
  description:
    "Formulir pengajuan permintaan desain publikasi satu pintu tanpa login dengan penerbitan Kode Tiket otomatis.",
};

export default function RequestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1 bg-white">
        <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
          <RequestForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
