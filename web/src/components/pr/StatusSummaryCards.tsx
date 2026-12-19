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
    <nav
      aria-label="Filter status antrean PR"
      className="border-b border-line-subtle bg-white"
    >
      <div
        role="group"
        aria-label="Pilih status tiket"
        className="-mb-px flex items-center gap-1 overflow-x-auto"
      >
        <button
          type="button"
          aria-pressed={isAllActive}
          onClick={() => onSelectStatus("")}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 text-xs transition-colors duration-150 ${
            isAllActive
              ? "border-ink font-semibold text-ink"
              : "border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink"
          }`}
        >
          <span>Semua</span>
          <span
            className={`tabular-nums ${
              isAllActive ? "text-ink-secondary" : "text-ink-muted"
            }`}
          >
            ({totalCount})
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
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2 text-xs transition-colors duration-150 ${
                isActive
                  ? "border-ink font-semibold text-ink"
                  : "border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                aria-hidden="true"
              />
              <span>{STATUS_TAB_LABEL[status]}</span>
              <span
                className={`tabular-nums ${
                  isActive ? "text-ink-secondary" : "text-ink-muted"
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
