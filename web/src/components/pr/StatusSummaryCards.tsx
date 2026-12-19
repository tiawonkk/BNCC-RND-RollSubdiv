"use client";

import { REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import type { RequestStatus } from "@/types/reqpr";

interface StatusSummaryCardsProps {
  counts: Record<RequestStatus, number>;
  totalCount: number;
  activeStatus: RequestStatus | "";
  onSelectStatus: (status: RequestStatus | "") => void;
}

const STATUS_TAB_LABEL: Record<RequestStatus, string> = {
  "Menunggu ACC": "Menunggu ACC",
  "Perlu Revisi Brief": "Revisi",
  "Diterima (ACC)": "ACC",
  Diproses: "Diproses",
  Selesai: "Selesai",
};

export function StatusSummaryCards({
  counts,
  totalCount,
  activeStatus,
  onSelectStatus,
}: StatusSummaryCardsProps) {
  const isAllActive = activeStatus === "";

  return (
    <nav aria-label="Filter status antrean PR">
      <div
        role="group"
        aria-label="Pilih status tiket"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        <button
          type="button"
          aria-pressed={isAllActive}
          onClick={() => onSelectStatus("")}
          className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs transition-colors duration-150 ${
            isAllActive
              ? "border-ink bg-ink font-medium text-white shadow-[0_1px_2px_rgba(17,24,39,0.06)]"
              : "border-line-subtle bg-white font-medium text-ink-secondary shadow-[0_1px_2px_rgba(17,24,39,0.03)] hover:border-line-strong hover:text-ink"
          }`}
        >
          <span>Semua</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
              isAllActive
                ? "bg-white/15 text-white"
                : "bg-canvas text-ink-muted"
            }`}
          >
            {totalCount}
          </span>
        </button>

        {REQUEST_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const count = counts[status] ?? 0;
          const isActive = activeStatus === status;

          return (
            <button
              key={status}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectStatus(isActive ? "" : status)}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs transition-colors duration-150 ${
                isActive
                  ? "border-ink bg-ink font-medium text-white shadow-[0_1px_2px_rgba(17,24,39,0.06)]"
                  : "border-line-subtle bg-white font-medium text-ink-secondary shadow-[0_1px_2px_rgba(17,24,39,0.03)] hover:border-line-strong hover:text-ink"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isActive ? "bg-[#D9F99D]" : meta.dotClass
                }`}
                aria-hidden="true"
              />
              <span>{STATUS_TAB_LABEL[status]}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "bg-canvas text-ink-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
