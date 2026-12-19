"use client";

import { ExternalLink } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  StatusBadge,
  TableSkeleton,
} from "@/components/shared";
import { formatDateId, getDeadlineBadge } from "@/lib/format";
import type { DesignRequest } from "@/types/reqpr";
import { getDeadlineTextToneClasses } from "./pr-helpers";

interface RequestQueueTableProps {
  items: DesignRequest[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  selectedTicketId: string | null;
  onSelectTicket: (request: DesignRequest) => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

export function RequestQueueTable({
  items,
  totalCount,
  isLoading,
  error,
  hasActiveFilters,
  selectedTicketId,
  onSelectTicket,
  onResetFilters,
  onRetry,
}: RequestQueueTableProps) {
  if (isLoading) {
    return (
      <div className="p-5 sm:p-6">
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 sm:p-6">
        <ErrorState
          title="Gagal memuat antrean PR"
          message={error}
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (items.length === 0) {
    if (totalCount === 0) {
      return (
        <div className="p-5 sm:p-6">
          <EmptyState
            title="Belum ada permintaan masuk"
            description="Permintaan dari Portal ReqPR akan langsung muncul di antrean ini."
            actionLabel="Muat Ulang"
            onAction={onRetry}
          />
        </div>
      );
    }

    return (
      <div className="p-5 sm:p-6">
        <EmptyState
          title="Tidak ada tiket yang cocok"
          description={
            hasActiveFilters
              ? "Ubah kata kunci atau reset filter untuk menampilkan seluruh antrean."
              : "Tidak ada data antrean untuk ditampilkan."
          }
          actionLabel={hasActiveFilters ? "Reset Filter" : "Muat Ulang"}
          onAction={hasActiveFilters ? onResetFilters : onRetry}
        />
      </div>
    );
  }

  return (
    <section
      aria-label="Daftar antrean permintaan desain"
      className="bg-white"
    >
      {/* Tabel Desktop & Tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line-subtle bg-surface-2/60 text-[11px] font-medium text-ink-muted">
              <th scope="col" className="py-3 pl-6 pr-4 font-medium">
                Tiket &amp; Judul
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Divisi
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">
                Deadline
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">
                PIC
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="py-3 pl-4 pr-6 text-right font-medium">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle text-sm">
            {items.map((item) => {
              const deadlineBadge = getDeadlineBadge(
                item.deadlineAt,
                item.status
              );
              const isSelected = selectedTicketId === item.ticketId;

              return (
                <tr
                  key={item.ticketId}
                  className={`transition-colors duration-150 ${
                    isSelected ? "bg-[#D9F99D]/20" : "hover:bg-surface-2/80"
                  }`}
                >
                  {/* Tiket & Judul */}
                  <td className="max-w-[320px] py-4 pl-6 pr-4 align-middle">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                        {item.ticketId}
                      </span>
                      {item.gdriveResultUrl ? (
                        <span
                          className="inline-flex items-center gap-1 rounded-full bg-[#D9F99D] px-2 py-0.5 text-[10px] font-medium text-[#1A2E05]"
                          title="Tautan Google Drive tersedia"
                        >
                          <ExternalLink
                            className="h-2.5 w-2.5"
                            aria-hidden="true"
                          />
                          <span>Drive</span>
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium text-ink">
                      {item.title}
                    </p>
                  </td>

                  {/* Divisi */}
                  <td className="max-w-[180px] px-4 py-4 align-middle">
                    <div className="truncate text-xs font-medium text-ink-secondary">
                      {item.division}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                      {item.requesterName}
                    </div>
                  </td>

                  {/* Deadline */}
                  <td className="whitespace-nowrap px-4 py-4 align-middle">
                    <div className="text-xs font-medium text-ink tabular-nums">
                      {formatDateId(item.deadlineAt)}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] tabular-nums ${getDeadlineTextToneClasses(
                        deadlineBadge.tone
                      )}`}
                    >
                      {deadlineBadge.label}
                    </div>
                  </td>

                  {/* PIC */}
                  <td className="whitespace-nowrap px-4 py-4 align-middle">
                    {item.picDesigner.trim() ? (
                      <span className="text-xs text-ink-secondary">
                        {item.picDesigner}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">Belum ditugaskan</span>
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="whitespace-nowrap px-4 py-4 align-middle">
                    <StatusBadge status={item.status} size="sm" />
                  </td>

                  {/* Aksi */}
                  <td className="whitespace-nowrap py-4 pl-4 pr-6 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => onSelectTicket(item)}
                      className="inline-flex min-h-[34px] items-center rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-white"
                    >
                      Tinjau
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Daftar Mobile Ringkas (< md) */}
      <ul className="divide-y divide-line-subtle bg-white md:hidden">
        {items.map((item) => {
          const deadlineBadge = getDeadlineBadge(item.deadlineAt, item.status);
          return (
            <li key={item.ticketId} className="space-y-2.5 px-4 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {item.ticketId}
                </span>
                <StatusBadge status={item.status} size="sm" />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-sm font-medium leading-snug text-ink">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-muted">
                  {item.division} · {item.requesterName}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="space-y-0.5 text-xs tabular-nums">
                  <div className="text-ink-secondary">
                    {formatDateId(item.deadlineAt)}{" "}
                    <span className={getDeadlineTextToneClasses(deadlineBadge.tone)}>
                      · {deadlineBadge.label}
                    </span>
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    PIC: {item.picDesigner.trim() || "—"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTicket(item)}
                  className="inline-flex min-h-[38px] shrink-0 items-center rounded-full border border-line-subtle bg-white px-4 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  Tinjau
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
