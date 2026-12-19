"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface ChecklistItem {
  id: string;
  code: string;
  title: string;
  detail: string;
  example: string;
}

const BRIEF_REQUIREMENTS: readonly ChecklistItem[] = [
  {
    id: "sla",
    code: "01",
    title: "Batas waktu pengajuan sesuai SLA (H-5 s.d. H-10)",
    detail:
      "Minimal H-5 hari kerja untuk Poster/Feed/Story tunggal, H-7 untuk Spanduk/Banner cetak, dan H-10 untuk Paket Publikasi Lengkap.",
    example: "Contoh: Acara 20 Des -> ajukan poster maksimal 13 Des.",
  },
  {
    id: "dimensions",
    code: "02",
    title: "Ukuran dan rasio media sudah jelas",
    detail:
      "Tentukan kanal publikasi dan dimensi akhir agar desainer tidak menebak ulang layout (mis. 1080×1350 px 4:5 atau cetak A3 300 DPI).",
    example: "Contoh: 1080×1350 px (4:5) + PDF A3 300 DPI CMYK.",
  },
  {
    id: "copywriting",
    code: "03",
    title: "Teks copywriting sudah final tanpa placeholder",
    detail:
      "Sertakan judul acara, tanggal, jam (WIB), lokasi atau tautan, pembicara, dan CTA yang sudah disetujui divisi.",
    example: "Hindari menulis 'TBA' atau 'teks menyusul via WA'.",
  },
  {
    id: "assets",
    code: "04",
    title: "Aset logo & foto di Google Drive terbuka",
    detail:
      "Kumpulkan logo (PNG transparan/SVG) dan foto resolusi tinggi dalam satu folder dengan izin 'Anyone with the link can view'.",
    example: "Uji tautan di mode incognito agar tidak terkunci Request Access.",
  },
  {
    id: "contact",
    code: "05",
    title: "Kontak WhatsApp & email PIC aktif tersedia",
    detail:
      "WhatsApp dipakai Tim PR untuk klarifikasi cepat, sedangkan email menerima notifikasi status ACC dan Selesai.",
    example: "Privasi terjaga: kontak disembunyikan di halaman Cek Status publik.",
  },
] as const;

export function BriefChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const totalCount = BRIEF_REQUIREMENTS.length;
  const completedCount = checkedIds.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const isAllReady = completedCount === totalCount;

  function toggleChecked(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) =>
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
    <section aria-labelledby="checklist-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2
            id="checklist-heading"
            className="text-sm font-semibold text-ink"
          >
            Checklist 5 Syarat Brief
          </h2>
          <span
            aria-live="polite"
            className={`font-mono text-xs tabular-nums ${
              isAllReady ? "font-medium text-[#166534]" : "text-ink-muted"
            }`}
          >
            {completedCount}/{totalCount} siap
          </span>
        </div>

        <div className="flex items-center gap-3">
          {!isAllReady && (
            <button
              type="button"
              onClick={handleCheckAll}
              className="inline-flex min-h-[36px] items-center text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              Tandai semua
            </button>
          )}
          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] items-center text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Subtle Progress Hairline */}
      <div
        role="progressbar"
        aria-label="Progres kesiapan brief"
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={completedCount}
        className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line-subtle"
      >
        <div
          className={`h-full rounded-full transition-[width,background-color] duration-200 ease-out ${
            isAllReady ? "bg-[#15803D]" : "bg-ink"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 5 Minimal Checklist Rows */}
      <ul
        className="mt-5 divide-y divide-line-subtle border-y border-line-subtle"
        role="list"
      >
        {BRIEF_REQUIREMENTS.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          const isExpanded = expandedIds.includes(item.id);
          const detailId = `brief-detail-${item.id}`;

          return (
            <li key={item.id} className="bg-white">
              <div className="flex items-center justify-between gap-3 py-1.5">
                <label
                  htmlFor={`brief-check-${item.id}`}
                  className="group flex min-h-[44px] flex-1 cursor-pointer items-center gap-3 py-1.5"
                >
                  <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                    <input
                      id={`brief-check-${item.id}`}
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleChecked(item.id)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                        isChecked
                          ? "border-ink bg-ink text-white"
                          : "border-line-strong bg-white text-transparent group-hover:border-ink"
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                  </span>

                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {item.code}
                  </span>

                  <span
                    className={`min-w-0 text-sm leading-snug transition-colors ${
                      isChecked
                        ? "text-ink-muted line-through"
                        : "font-medium text-ink"
                    }`}
                  >
                    {item.title}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => toggleExpanded(item.id)}
                  aria-expanded={isExpanded}
                  aria-controls={detailId}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
                >
                  <span>Detail</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {isExpanded && (
                <div
                  id={detailId}
                  className="pb-4 pl-8 pr-2 pt-0.5 text-xs leading-relaxed text-ink-secondary sm:pl-14"
                >
                  <p className="max-w-[64ch]">{item.detail}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                    {item.example}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
