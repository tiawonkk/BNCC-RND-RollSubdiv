"use client";

import { REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import type { RequestStatus } from "@/types/reqpr";

interface StatusSummaryCardsProps {
  counts: Record<RequestStatus, number>;
  totalCount: number;
  activeStatus: RequestStatus | "";
  onSelectStatus: (status: RequestStatus | "") => void;
}

export function StatusSummaryCards({
  counts,
  totalCount,
  activeStatus,
  onSelectStatus,
}: StatusSummaryCardsProps) {
  return (
    <section aria-label="Ringkasan status antrean desain">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {REQUEST_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const count = counts[status] ?? 0;
          const pct =
            totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
          const isActive = activeStatus === status;

          return (
            <button
              key={status}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectStatus(isActive ? "" : status)}
              className={`group flex min-h-[96px] flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150 ${
                isActive
                  ? "border-accent bg-accent-soft/50 ring-1 ring-accent"
                  : "border-line-subtle bg-surface-1 hover:border-line-strong hover:bg-surface-2/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{meta.label}</span>
                </span>
                {isActive && (
                  <span className="shrink-0 rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Aktif
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                  {count}
                </span>
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  {pct}% dari total
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
