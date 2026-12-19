"use client";

import { useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { DIVISIONS, PR_DESIGNERS } from "@/lib/constants";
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
  const [filtersOpen, setFiltersOpen] = useState(false);

  const secondaryCount =
    (filters.division ? 1 : 0) +
    (filters.pic ? 1 : 0) +
    (filters.deadline !== "all" ? 1 : 0);

  const deadlineLabel =
    DEADLINE_FILTER_OPTIONS.find((opt) => opt.value === filters.deadline)
      ?.label ?? "";

  const picLabel =
    filters.pic === UNASSIGNED_PIC_VALUE ? "Belum Ditugaskan" : filters.pic;

  return (
    <section
      aria-label="Pencarian dan filter antrean PR"
      className="border-b border-line-subtle bg-white px-4 py-4 sm:px-6"
    >
      {/* Bar Utama 1 Baris */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="pr-filter-search"
            type="search"
            aria-label="Cari kode tiket, judul, atau pemohon"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder="Cari tiket, judul, atau pemohon..."
            className="min-h-[40px] w-full rounded-xl border border-line-subtle bg-surface-2 pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-line-strong focus:border-accent focus:bg-white"
          />
          {filters.q ? (
            <button
              type="button"
              onClick={() => onChange({ q: "" })}
              aria-label="Hapus pencarian"
              className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-ink-muted transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((prev) => !prev)}
          aria-expanded={filtersOpen}
          aria-controls="pr-advanced-filters"
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 ${
            filtersOpen || secondaryCount > 0
              ? "border-ink bg-ink text-white"
              : "border-line-subtle bg-white text-ink-secondary hover:border-line-strong hover:text-ink"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filter</span>
          {secondaryCount > 0 ? (
            <span className="rounded-full bg-[#D9F99D] px-1.5 py-0.5 text-[10px] font-semibold text-[#1A2E05] tabular-nums">
              {secondaryCount}
            </span>
          ) : null}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              filtersOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[40px] items-center rounded-full px-3 text-xs font-medium text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
          >
            Reset
          </button>
        ) : null}

        <span className="ml-auto hidden text-xs text-ink-muted tabular-nums sm:inline">
          {activeFilterCount > 0
            ? `${filteredCount} dari ${totalCount} tiket`
            : `${totalCount} tiket`}
        </span>
      </div>

      {/* Chip filter aktif ringkas saat panel filter tertutup */}
      {!filtersOpen && secondaryCount > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {filters.division ? (
            <button
              type="button"
              onClick={() => onChange({ division: "" })}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-line-subtle bg-canvas px-3 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              <span>{filters.division}</span>
              <X className="h-3 w-3 text-ink-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.pic ? (
            <button
              type="button"
              onClick={() => onChange({ pic: "" })}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-line-subtle bg-canvas px-3 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              <span>PIC: {picLabel}</span>
              <X className="h-3 w-3 text-ink-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.deadline !== "all" ? (
            <button
              type="button"
              onClick={() => onChange({ deadline: "all" })}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-line-subtle bg-canvas px-3 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              <span>{deadlineLabel}</span>
              <X className="h-3 w-3 text-ink-muted" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Panel Dropdown Collapsible: Divisi, PIC, Tenggat */}
      {filtersOpen ? (
        <div
          id="pr-advanced-filters"
          className="mt-3 grid grid-cols-1 gap-2.5 border-t border-line-subtle pt-3 sm:grid-cols-3"
        >
          <select
            id="pr-filter-division"
            aria-label="Filter berdasarkan divisi"
            value={filters.division}
            onChange={(e) => onChange({ division: e.target.value })}
            className="min-h-[40px] w-full rounded-xl border border-line-subtle bg-white px-3 text-xs text-ink transition-colors duration-150 hover:border-line-strong focus:border-accent"
          >
            <option value="">Semua Divisi</option>
            {DIVISIONS.map((division) => (
              <option key={division} value={division}>
                {division}
              </option>
            ))}
          </select>

          <select
            id="pr-filter-pic"
            aria-label="Filter berdasarkan PIC desainer"
            value={filters.pic}
            onChange={(e) => onChange({ pic: e.target.value })}
            className="min-h-[40px] w-full rounded-xl border border-line-subtle bg-white px-3 text-xs text-ink transition-colors duration-150 hover:border-line-strong focus:border-accent"
          >
            <option value="">Semua PIC</option>
            <option value={UNASSIGNED_PIC_VALUE}>Belum Ditugaskan</option>
            {PR_DESIGNERS.map((designer) => (
              <option key={designer} value={designer}>
                {designer}
              </option>
            ))}
          </select>

          <select
            id="pr-filter-deadline"
            aria-label="Filter berdasarkan tenggat waktu"
            value={filters.deadline}
            onChange={(e) =>
              onChange({ deadline: e.target.value as DeadlineFilterValue })
            }
            className="min-h-[40px] w-full rounded-xl border border-line-subtle bg-white px-3 text-xs text-ink transition-colors duration-150 hover:border-line-strong focus:border-accent"
          >
            {DEADLINE_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </section>
  );
}
