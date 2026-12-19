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
    label: "Panduan",
    detail:
      "Cek syarat brief, ukuran media, dan batas waktu SLA sebelum mengisi formulir.",
  },
  {
    number: "02",
    label: "Isi Form",
    detail:
      "Kirim brief tanpa login dan simpan Kode Tiket serta tautan kelola yang dikirim ke email.",
  },
  {
    number: "03",
    label: "ACC & Email",
    detail:
      "Tim PR meninjau kelengkapan brief dalam target maks. 12 jam kerja lalu mengirim notifikasi email.",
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
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar variant="portal" />

      <main id="main-content" className="flex-1">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
          {/* Hero Card */}
          <section
            aria-labelledby="hero-heading"
            className="rounded-3xl border border-line-subtle bg-gradient-to-br from-[#EBF5FF] via-[#F7FBFF] to-white p-8 shadow-[0_1px_3px_rgba(17,24,39,0.04)] sm:p-10"
          >
            <span className="inline-flex items-center rounded-full bg-[#D9F99D] px-3 py-1 text-xs font-semibold text-[#1A2E05]">
              Tanpa Login · Satu Pintu Tim PR
            </span>

            <h1
              id="hero-heading"
              className="mt-5 max-w-2xl text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-5xl"
            >
              Pengajuan desain PR, satu pintu.
            </h1>

            <p className="mt-3.5 max-w-[52ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
              Kirim brief terstruktur tanpa akun, terima kode tiket di email,
              dan pantau antrean hingga file siap diunduh.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/request"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
              >
                <span>Buat Request</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/panduan"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-strong bg-white px-6 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink active:scale-[0.99]"
              >
                Panduan
              </Link>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 sm:ml-2 sm:pt-0">
                <Link
                  href="/request/kelola"
                  className="inline-flex min-h-[40px] items-center text-sm font-medium text-ink-secondary transition-colors hover:text-ink hover:underline underline-offset-4"
                >
                  Kelola / revisi tiket
                </Link>
                <Link
                  href="/status"
                  className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-ink-secondary transition-colors hover:text-ink hover:underline underline-offset-4"
                >
                  <span>Cek status</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* 4-Step Card Row */}
          <section aria-label="Alur singkat pengajuan">
            <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
                >
                  <span className="block font-mono text-xs font-medium tabular-nums text-ink-muted">
                    {step.number}
                  </span>
                  <span className="mt-2 block text-sm font-semibold tracking-[-0.01em] text-ink sm:text-base">
                    {step.label}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* Progressive Disclosure Card: SLA & Workflow Details (Closed by Default) */}
          <section
            aria-label="Ketentuan SLA dan detail alur"
            className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
          >
            <details className="group">
              <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink transition-colors duration-150 hover:text-ink-secondary [&::-webkit-details-marker]:hidden">
                <span>Lihat ketentuan SLA &amp; detail alur</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="mt-6 space-y-8 border-t border-line-subtle pt-6">
                {/* SLA Table */}
                <div>
                  <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Ketentuan SLA Pengajuan
                  </h2>

                  {/* Mobile Stacked List */}
                  <dl className="mt-3 divide-y divide-line-subtle border-y border-line-subtle sm:hidden">
                    {SLA_RULES.map((rule) => (
                      <div key={rule.category} className="space-y-1 py-3">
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

                  {/* Desktop Table */}
                  <div className="mt-3 hidden border-y border-line-subtle sm:block">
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

                {/* 4-Stage Detail */}
                <div className="border-t border-line-subtle pt-6">
                  <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Detail 4 Tahap
                  </h2>
                  <ol className="mt-3 divide-y divide-line-subtle border-y border-line-subtle">
                    {WORKFLOW_STEPS.map((step) => (
                      <li
                        key={step.number}
                        className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                      >
                        <div className="flex shrink-0 items-baseline gap-3 sm:w-44">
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
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
