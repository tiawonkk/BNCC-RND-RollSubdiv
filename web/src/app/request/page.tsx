import type { Metadata } from "next";
import { Footer, Navbar } from "@/components/shared";
import { RequestForm } from "@/components/portal";

export const metadata: Metadata = {
  title: "Buat Request Desain | ReqPR - WEB",
  description:
    "Formulir pengajuan permintaan desain publikasi satu pintu tanpa login dengan pratinjau brief langsung dan penerbitan Kode Tiket otomatis.",
};

export default function RequestPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <RequestForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
