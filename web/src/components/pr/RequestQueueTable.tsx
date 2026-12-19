"use client";

import {
  CalendarClock,
  ClipboardCheck,
  ExternalLink,
  UserCheck,
  UserMinus,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  StatusBadge,
  TableSkeleton,
} from "@/components/shared";
import { formatDateId, getDeadlineBadge } from "@/lib/format";
import type { DesignRequest } from "@/types/reqpr";
import { getDeadlineToneClasses } from "./pr-helpers";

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
      <div className="rounded-xl border border-line-subtle bg-surface-1 p-4 sm:p-5">
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-line-subtle bg-surface-1 p-6">
        <ErrorState
          title="Gagal Memuat Antrean PR"
          message={error}
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (items.length === 0) {
    if (totalCount === 0) {
      return (
        <div className="rounded-xl border border-line-subtle bg-surface-1 p-6">
          <EmptyState
            title="Belum Ada Request Desain Masuk"
            description="Permintaan yang dikirim divisi lain melalui Portal ReqPR akan langsung tercatat pada antrean terpusat ini."
            actionLabel="Muat Ulang Data"
            onAction={onRetry}
          />
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-line-subtle bg-surface-1 p-6">
        <EmptyState
          title="Tidak Ada Tiket yang Cocok"
          description={
            hasActiveFilters
              ? "Kombinasi pencarian atau filter saat ini tidak menghasilkan tiket. Reset filter untuk melihat seluruh antrean PR."
              : "Tidak ada data antrean untuk ditampilkan."
          }
          actionLabel={hasActiveFilters ? "Reset Semua Filter" : "Muat Ulang"}
          onAction={hasActiveFilters ? onResetFilters : onRetry}
        />
      </div>
    );
  }

  return (
    <section
      aria-label="Tabel antrean permintaan desain terpusat"
      className="overflow-hidden rounded-xl border border-line-subtle bg-surface-1"
    >
      {/* Tampilan Tabel Desktop & Tablet Lebar */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line-subtle bg-surface-2/80 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Kode Tiket
              </th>
              <th scope="col" className="px-4 py-3">
                Judul &amp; Format Media
              </th>
              <th scope="col" className="px-4 py-3">
                Divisi &amp; Pemohon
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Deadline
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                PIC Desainer
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">
                Status
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">
                Aksi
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
                    isSelected
                      ? "bg-accent-soft/45"
                      : "hover:bg-surface-2/45"
                  }`}
                >
                  {/* Kode Tiket */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <div className="font-mono text-xs font-semibold text-ink tabular-nums">
                      {item.ticketId}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
                      {item.sourceChannel}
                    </div>
                  </td>

                  {/* Judul & Format */}
                  <td className="max-w-[320px] px-4 py-3.5 align-top">
                    <p className="line-clamp-2 font-semibold leading-snug text-ink">
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span>{item.mediaFormat}</span>
                      {item.gdriveResultUrl && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#DCFCE7] px-1.5 py-0.5 text-[11px] font-medium text-[#166534]">
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          Link Final
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Divisi & Pemohon */}
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-ink">{item.division}</div>
                    <div className="mt-0.5 text-xs text-ink-muted">
                      {item.requesterName}
                    </div>
                  </td>

                  {/* Deadline + Badge Urgensi */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <div className="font-medium text-ink tabular-nums">
                      {formatDateId(item.deadlineAt)}
                    </div>
                    <span
                      className={`mt-1 inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getDeadlineToneClasses(
                        deadlineBadge.tone
                      )}`}
                    >
                      {deadlineBadge.label}
                    </span>
                  </td>

                  {/* PIC Desainer */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    {item.picDesigner.trim() ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                        <UserCheck
                          className="h-3.5 w-3.5 text-accent"
                          aria-hidden="true"
                        />
                        <span>{item.picDesigner}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs italic text-ink-muted">
                        <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Belum ditugaskan</span>
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <StatusBadge status={item.status} size="sm" />
                  </td>

                  {/* Aksi */}
                  <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                    <button
                      type="button"
                      onClick={() => onSelectTicket(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-3 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-accent hover:bg-accent-soft hover:text-accent active:translate-y-[0.5px]"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tinjau / ACC</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tampilan Kartu Responsif untuk Layar Sempit (< md) */}
      <ul className="divide-y divide-line-subtle md:hidden">
        {items.map((item) => {
          const deadlineBadge = getDeadlineBadge(item.deadlineAt, item.status);
          return (
            <li key={item.ticketId} className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                  {item.ticketId}
                </span>
                <StatusBadge status={item.status} size="sm" />
              </div>

              <div>
                <h3 className="text-sm font-semibold leading-snug text-ink">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {item.mediaFormat} · {item.division} ({item.requesterName})
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-2/70 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                  <CalendarClock
                    className="h-3.5 w-3.5 text-ink-muted"
                    aria-hidden="true"
                  />
                  {formatDateId(item.deadlineAt)}
                </span>
                <span
                  className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getDeadlineToneClasses(
                    deadlineBadge.tone
                  )}`}
                >
                  {deadlineBadge.label}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-ink-muted">
                  PIC:{" "}
                  <strong className="font-medium text-ink-secondary">
                    {item.picDesigner.trim() || "Belum ditugaskan"}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTicket(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-hover"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tinjau / ACC</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
