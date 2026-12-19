"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

interface ChecklistItem {
  id: string;
  code: string;
  title: string;
  detail: string;
  exampleHint: string;
}

const BRIEF_REQUIREMENTS: readonly ChecklistItem[] = [
  {
    id: "sla",
    code: "01",
    title: "Batas waktu pengajuan sesuai ketentuan SLA (H-X hari kerja)",
    detail:
      "Minimal H-5 hari kerja untuk Poster/Feed/Story tunggal, H-7 untuk Spanduk/Banner cetak, dan H-10 untuk Paket Publikasi Lengkap.",
    exampleHint: "Contoh: Acara tgl 20 Des -> ajukan poster maksimal 13 Des.",
  },
  {
    id: "dimensions",
    code: "02",
    title: "Ukuran dan rasio media sudah ditentukan secara spesifik",
    detail:
      "Tentukan kanal publikasi dan dimensi akhir agar desainer tidak perlu menebak ulang layout (misalnya 4:5 untuk IG Feed atau A3 300 DPI untuk cetak).",
    exampleHint: "Contoh: 1080x1350 px (4:5) + PDF A3 300 DPI CMYK.",
  },
  {
    id: "copywriting",
    code: "03",
    title: "Copywriting final sudah disetujui koordinator divisi",
    detail:
      "Seluruh teks wajib sudah final: judul acara, subjudul, hari/tanggal, jam (WIB), lokasi atau tautan meeting, narasumber, dan call-to-action (CTA).",
    exampleHint:
      "Hindari menulis 'teks menyusul' atau 'TBA' pada informasi inti acara.",
  },
  {
    id: "assets",
    code: "04",
    title: "Logo & foto beresolusi tinggi dengan tautan Google Drive terbuka",
    detail:
      "Kumpulkan logo divisi/partner (PNG transparan atau SVG) dan foto narasumber di satu folder Drive dengan izin 'Siapa saja yang memiliki link dapat melihat'.",
    exampleHint:
      "Pastikan tautan tidak terkunci (Request Access) saat dibuka di mode incognito.",
  },
  {
    id: "contact",
    code: "05",
    title: "Kontak PIC divisi (WhatsApp & email aktif) tersedia",
    detail:
      "Nomor WhatsApp dipakai Tim PR untuk klarifikasi cepat bila ada koreksi, sedangkan email aktif menerima notifikasi otomatis status ACC dan Selesai.",
    exampleHint:
      "Privasi terjaga: nomor WA dan email disensor di halaman Cek Status publik.",
  },
] as const;

export function BriefChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const totalCount = BRIEF_REQUIREMENTS.length;
  const completedCount = checkedIds.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const isAllReady = completedCount === totalCount;

  function toggleItem(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleCheckAll() {
    setCheckedIds(BRIEF_REQUIREMENTS.map((item) => item.id));
  }

  function handleReset() {
    setCheckedIds([]);
  }

  return (
    <section
      aria-labelledby="checklist-heading"
      className="rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-line-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-ink-muted">
            Pemeriksaan Pra-Pengajuan
          </p>
          <h2
            id="checklist-heading"
            className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
          >
            Checklist 5 Syarat Wajib Brief
          </h2>
          <p className="max-w-[60ch] text-sm leading-relaxed text-ink-secondary">
            Centang setiap syarat di bawah ini sebelum membuka formulir. Brief
            yang lengkap pada percobaan pertama mempercepat proses ACC tim PR.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCheckAll}
            disabled={isAllReady}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tandai Semua Siap
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={completedCount === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-subtle bg-surface-2 px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Readiness Progress Bar */}
      <div className="mt-5 rounded-xl border border-line-subtle bg-surface-2 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink">
              Progres Kesiapan Brief
            </span>
            {isAllReady && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#22C55E]/40 bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Siap Diajukan
              </span>
            )}
          </div>
          <p className="font-mono text-sm font-semibold tabular-nums text-ink">
            {completedCount}/{totalCount} syarat{" "}
            <span className="text-ink-muted">({progressPct}%)</span>
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Progres kesiapan brief desain"
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-valuenow={completedCount}
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-line-subtle"
        >
          <div
            className={`h-full rounded-full transition-[width,background-color] duration-200 ease-out ${
              isAllReady ? "bg-[#15803D]" : "bg-accent"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist Items */}
      <ul className="mt-5 divide-y divide-line-subtle" role="list">
        {BRIEF_REQUIREMENTS.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
              <label
                htmlFor={`brief-check-${item.id}`}
                className={`group flex min-h-[44px] cursor-pointer items-start gap-3.5 rounded-xl p-2.5 transition-colors duration-150 sm:p-3 ${
                  isChecked
                    ? "bg-accent-soft/60"
                    : "hover:bg-surface-2/70"
                }`}
              >
                <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                  <input
                    id={`brief-check-${item.id}`}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleItem(item.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                      isChecked
                        ? "border-accent bg-accent text-white"
                        : "border-line-strong bg-surface-1 text-transparent group-hover:border-accent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                </span>

                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-ink-muted">
                      {item.code}
                    </span>
                    <span
                      className={`text-sm font-semibold leading-snug sm:text-[15px] ${
                        isChecked ? "text-ink" : "text-ink"
                      }`}
                    >
                      {item.title}
                    </span>
                  </span>
                  <span className="block max-w-[68ch] text-sm leading-relaxed text-ink-secondary">
                    {item.detail}
                  </span>
                  <span className="block font-mono text-xs text-ink-muted">
                    {item.exampleHint}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {/* Contextual Footer Callout */}
      <div
        aria-live="polite"
        className={`mt-5 flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
          isAllReady
            ? "border-[#22C55E]/40 bg-[#DCFCE7]/50"
            : "border-line-subtle bg-surface-2"
        }`}
      >
        <p className="max-w-[58ch] text-sm leading-relaxed text-ink-secondary">
          {isAllReady ? (
            <span className="font-medium text-[#166534]">
              Seluruh 5 syarat wajib brief telah tercentang. Anda siap mengisi
              formulir permintaan desain untuk langsung masuk antrean ACC.
            </span>
          ) : (
            <>
              Masih ada{" "}
              <strong className="font-mono tabular-nums text-ink">
                {totalCount - completedCount}
              </strong>{" "}
              syarat yang belum dicentang. Anda tetap dapat melanjutkan ke
              formulir kapan saja jika materi sudah siap.
            </>
          )}
        </p>

        <Link
          href="/request"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
        >
          Isi Form Request Sekarang
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
