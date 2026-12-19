import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Footer, Navbar } from "@/components/shared";
import { SLA_RULES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "ReqPR - WEB | Portal Satu Pintu Permintaan Desain PR",
  description:
    "Ajukan permintaan desain publikasi satu pintu tanpa login, pelajari panduan brief, dan pantau status antrean Tim PR.",
};

const WORKFLOW_STEPS = [
  {
    number: "01",
    label: "Baca Panduan",
    detail:
      "Cek syarat brief, ukuran media, dan batas waktu SLA sebelum mengisi formulir.",
  },
  {
    number: "02",
    label: "Isi Form",
    detail:
      "Kirim brief tanpa login dan simpan Kode Tiket otomatis yang muncul setelah submit.",
  },
  {
    number: "03",
    label: "ACC Tim PR",
    detail:
      "Tim PR meninjau kelengkapan brief dalam target maks. 12 jam kerja lalu menugaskan desainer.",
  },
  {
    number: "04",
    label: "Ambil di Drive",
    detail:
      "Saat status Selesai, tautan Google Drive hasil desain langsung tersedia di halaman Cek Status.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1 bg-white">
        {/* Hero */}
        <section
          aria-labelledby="hero-heading"
          className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24"
        >
          <p className="text-xs font-medium text-ink-muted">
            Divisi Public Relations · Tanpa Login
          </p>

          <h1
            id="hero-heading"
            className="mt-4 max-w-2xl text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-5xl"
          >
            Pengajuan desain PR, satu pintu.
          </h1>

          <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-ink-secondary">
            Ajukan brief terstruktur tanpa akun, terima kode tiket, lalu pantau
            hingga selesai.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/request"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ink px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
            >
              Buat Request
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/panduan"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line-subtle bg-white px-5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong active:scale-[0.99]"
            >
              Panduan Brief
            </Link>

            <Link
              href="/status"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink sm:ml-2"
            >
              <span>Cek status permintaan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Compact 4-Step Strip */}
        <section
          aria-label="Alur singkat pengajuan"
          className="border-t border-line-subtle"
        >
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <ol className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
              {WORKFLOW_STEPS.map((step) => (
                <li key={step.number} className="space-y-1.5">
                  <span className="block font-mono text-xs tabular-nums text-ink-muted">
                    {step.number}
                  </span>
                  <span className="block text-sm font-medium text-ink">
                    {step.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Progressive Disclosure: SLA & Workflow Details (Closed by Default) */}
        <section
          aria-label="Ketentuan SLA dan detail alur"
          className="border-t border-line-subtle"
        >
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
            <details className="group">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink [&::-webkit-details-marker]:hidden">
                <span>Lihat ketentuan SLA &amp; detail alur</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="mt-8 space-y-10 pb-4">
                {/* SLA Table */}
                <div>
                  <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Ketentuan SLA Pengajuan
                  </h2>

                  {/* Mobile Stacked List */}
                  <dl className="mt-4 divide-y divide-line-subtle border-y border-line-subtle sm:hidden">
                    {SLA_RULES.map((rule) => (
                      <div key={rule.category} className="space-y-1 py-3.5">
                        <dt className="text-sm font-medium text-ink">
                          {rule.category}
                        </dt>
                        <dd className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums text-ink-secondary">
                          <span>{rule.leadTime}</span>
                          <span className="text-ink-muted">
                            {rule.triageTarget}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Desktop Hairline Table */}
                  <div className="mt-4 hidden border-y border-line-subtle sm:block">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-line-subtle text-xs font-medium text-ink-muted">
                          <th scope="col" className="py-3 pr-4 font-medium">
                            Kategori Media
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Batas Minimal
                          </th>
                          <th
                            scope="col"
                            className="py-3 pl-4 text-right font-medium"
                          >
                            Target Review
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line-subtle text-sm">
                        {SLA_RULES.map((rule) => (
                          <tr key={rule.category}>
                            <td className="py-3.5 pr-4 font-medium text-ink">
                              {rule.category}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-ink">
                              {rule.leadTime}
                            </td>
                            <td className="py-3.5 pl-4 text-right font-mono text-xs tabular-nums text-ink-muted">
                              {rule.triageTarget}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-ink-muted">
                    Jam operasional Senin–Jumat. Waktu pengerjaan dihitung
                    setelah brief berstatus Diterima (ACC).
                  </p>
                </div>

                {/* 4-Stage Brief Explanation */}
                <div className="border-t border-line-subtle pt-8">
                  <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Detail 4 Tahap
                  </h2>
                  <ol className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
                    {WORKFLOW_STEPS.map((step) => (
                      <li
                        key={step.number}
                        className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                      >
                        <div className="flex shrink-0 items-baseline gap-3 sm:w-40">
                          <span className="font-mono text-xs tabular-nums text-ink-muted">
                            {step.number}
                          </span>
                          <span className="text-sm font-medium text-ink">
                            {step.label}
                          </span>
                        </div>
                        <p className="max-w-[62ch] text-xs leading-relaxed text-ink-secondary">
                          {step.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </details>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
