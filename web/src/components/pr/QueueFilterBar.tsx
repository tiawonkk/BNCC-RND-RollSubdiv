"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { DIVISIONS, PR_DESIGNERS, REQUEST_STATUSES } from "@/lib/constants";
import type { RequestStatus } from "@/types/reqpr";
import {
  DEADLINE_FILTER_OPTIONS,
  type DeadlineFilterValue,
  UNASSIGNED_PIC_VALUE,
} from "./pr-helpers";

export interface QueueFilterState {
  q: string;
  division: string;
  status: RequestStatus | "";
  pic: string;
  deadline: DeadlineFilterValue;
}

interface QueueFilterBarProps {
  filters: QueueFilterState;
  filteredCount: number;
  totalCount: number;
  activeFilterCount: number;
  onChange: (patch: Partial<QueueFilterState>) => void;
  onReset: () => void;
}

export function QueueFilterBar({
  filters,
  filteredCount,
  totalCount,
  activeFilterCount,
  onChange,
  onReset,
}: QueueFilterBarProps) {
  return (
    <section
      aria-label="Filter dan pencarian antrean PR"
      className="rounded-xl border border-line-subtle bg-surface-1 p-4"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
        {/* Input Cari: kode / judul / pemohon */}
        <div className="lg:col-span-4">
          <label
            htmlFor="pr-filter-search"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Cari Tiket
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="pr-filter-search"
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value })}
              placeholder="Kode tiket, judul desain, atau pemohon..."
              className="min-h-[40px] w-full rounded-lg border border-line-strong bg-surface-1 pl-9 pr-9 text-sm text-ink placeholder:text-ink-muted/75 transition-colors duration-150 hover:border-ink-muted focus:border-accent"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => onChange({ q: "" })}
                aria-label="Hapus kata kunci pencarian"
                className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Dropdown Divisi */}
        <div className="lg:col-span-2">
          <label
            htmlFor="pr-filter-division"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Divisi
          </label>
          <select
            id="pr-filter-division"
            value={filters.division}
            onChange={(e) => onChange({ division: e.target.value })}
            className="min-h-[40px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent"
          >
            <option value="">Semua Divisi</option>
            {DIVISIONS.map((division) => (
              <option key={division} value={division}>
                {division}
              </option>
            ))}
          </select>
        </div>

        {/* Dropdown Status */}
        <div className="lg:col-span-2">
          <label
            htmlFor="pr-filter-status"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Status
          </label>
          <select
            id="pr-filter-status"
            value={filters.status}
            onChange={(e) =>
              onChange({ status: e.target.value as RequestStatus | "" })
            }
            className="min-h-[40px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent"
          >
            <option value="">Semua Status</option>
            {REQUEST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Dropdown PIC Desainer */}
        <div className="lg:col-span-2">
          <label
            htmlFor="pr-filter-pic"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            PIC Desainer
          </label>
          <select
            id="pr-filter-pic"
            value={filters.pic}
            onChange={(e) => onChange({ pic: e.target.value })}
            className="min-h-[40px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent"
          >
            <option value="">Semua PIC</option>
            <option value={UNASSIGNED_PIC_VALUE}>Belum Ditugaskan</option>
            {PR_DESIGNERS.map((designer) => (
              <option key={designer} value={designer}>
                {designer}
              </option>
            ))}
          </select>
        </div>

        {/* Filter Tenggat */}
        <div className="lg:col-span-2">
          <label
            htmlFor="pr-filter-deadline"
            className="mb-1 block text-xs font-medium text-ink-muted"
          >
            Tenggat Waktu
          </label>
          <select
            id="pr-filter-deadline"
            value={filters.deadline}
            onChange={(e) =>
              onChange({ deadline: e.target.value as DeadlineFilterValue })
            }
            className="min-h-[40px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent"
          >
            {DEADLINE_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Footer baris filter: counter + tombol reset */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">
            Menampilkan{" "}
            <strong className="font-semibold text-ink">{filteredCount}</strong>{" "}
            dari{" "}
            <strong className="font-semibold text-ink">{totalCount}</strong>{" "}
            tiket
          </span>
          <span aria-hidden="true" className="text-line-strong">
            ·
          </span>
          <span>Urutan: Antrean aktif deadline terdekat</span>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={activeFilterCount === 0}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line-subtle bg-surface-2/60 px-3 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            Reset Filter
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </span>
        </button>
      </div>
    </section>
  );
}
