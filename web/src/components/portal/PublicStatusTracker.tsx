"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  CardSkeleton,
  EmptyState,
  ErrorState,
  StatusBadge,
} from "@/components/shared";
import { DIVISIONS, REQUEST_STATUSES } from "@/lib/constants";
import {
  formatDateId,
  formatDateTimeId,
  getDeadlineBadge,
} from "@/lib/format";
import type { PublicDesignRequest, RequestStatus } from "@/types/reqpr";

interface PublicRequestsResponse {
  data: PublicDesignRequest[];
  lastSyncedAt: string;
  dataMode: string;
}

function isValidExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

export function PublicStatusTracker() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialDivision = searchParams.get("division") ?? "";
  const initialStatus = searchParams.get("status") ?? "";
  const simulateErrorParam = searchParams.get("simulateError") ?? "";

  const [queryInput, setQueryInput] = useState<string>(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(initialQuery);
  const [division, setDivision] = useState<string>(initialDivision);
  const [status, setStatus] = useState<string>(initialStatus);

  const [requests, setRequests] = useState<PublicDesignRequest[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    const nextQ = searchParams.get("q") ?? "";
    const nextDiv = searchParams.get("division") ?? "";
    const nextStatus = searchParams.get("status") ?? "";
    setQueryInput(nextQ);
    setDebouncedQuery(nextQ);
    setDivision(nextDiv);
    setStatus(nextStatus);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryInput);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const fetchRequests = useCallback(
    async (signal?: AbortSignal, manual = false) => {
      if (manual || hasLoadedOnceRef.current) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const params = new URLSearchParams();
        params.set("scope", "public");
        if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
        if (division) params.set("division", division);
        if (status) params.set("status", status);
        if (manual) params.set("refresh", "1");
        if (simulateErrorParam === "1" || simulateErrorParam === "true") {
          params.set("simulateError", "1");
        }

        const response = await fetch(`/api/requests?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
          signal,
        });

        if (!response.ok) {
          const errPayload = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            errPayload.error ||
              `Gagal mengambil data antrean (HTTP ${response.status}).`
          );
        }

        const payload = (await response.json()) as PublicRequestsResponse;
        setRequests(Array.isArray(payload.data) ? payload.data : []);
        hasLoadedOnceRef.current = true;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Terjadi kendala saat memuat status antrean publik."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [debouncedQuery, division, status, simulateErrorParam]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchRequests(controller.signal, false);
    return () => controller.abort();
  }, [fetchRequests]);

  const hasActiveFilters = Boolean(queryInput.trim() || division || status);

  function handleResetFilters() {
    setQueryInput("");
    setDebouncedQuery("");
    setDivision("");
    setStatus("");
  }

  function handleManualRefresh() {
    void fetchRequests(undefined, true);
  }

  function toggleExpanded(ticketId: string) {
    setExpandedIds((prev) =>
      prev.includes(ticketId)
        ? prev.filter((id) => id !== ticketId)
        : [...prev, ticketId]
    );
  }

  return (
    <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-6">
      {/* Compact Search & Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="status-search"
            type="search"
            aria-label="Cari kode tiket, judul, atau pemohon"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Cari tiket, judul, atau pemohon..."
            className="block min-h-[44px] w-full rounded-xl border border-line-strong bg-white py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 hover:border-ink-muted focus:border-ink focus:outline-none"
          />
          {queryInput ? (
            <button
              type="button"
              onClick={() => {
                setQueryInput("");
                setDebouncedQuery("");
              }}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:flex-nowrap">
          <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none">
            <select
              id="status-division-filter"
              aria-label="Filter divisi"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              className="block h-11 w-full appearance-none truncate rounded-xl border border-line-strong bg-white pl-3 pr-8 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-ink focus:outline-none"
            >
              <option value="">Semua Divisi</option>
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
            <select
              id="status-state-filter"
              aria-label="Filter status"
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus | "")}
              className="block h-11 w-full appearance-none truncate rounded-xl border border-line-strong bg-white pl-3 pr-8 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-ink focus:outline-none"
            >
              <option value="">Semua Status</option>
              {REQUEST_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isLoading || isRefreshing}
            aria-label="Muat ulang daftar"
            title="Muat ulang"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-subtle bg-white text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Single-Line Privacy Notice & Result Count */}
      <div
        aria-live="polite"
        className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted"
      >
        <p>Kontak pribadi pemohon tidak ditampilkan demi privasi.</p>

        <div className="flex items-center gap-3">
          {!isLoading && !errorMessage ? (
            <span className="font-mono tabular-nums">
              {requests.length} tiket
            </span>
          ) : null}
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-ink-secondary transition-colors hover:text-ink hover:underline underline-offset-4"
            >
              Reset filter
            </button>
          ) : null}
        </div>
      </div>

      {/* States & Flat Ticket List */}
      <div className="mt-5">
        {isLoading ? (
          <CardSkeleton rows={4} />
        ) : errorMessage ? (
          <ErrorState
            title="Gagal memuat antrean"
            message={errorMessage}
            onRetry={handleManualRefresh}
          />
        ) : requests.length === 0 ? (
          <EmptyState
            title={
              hasActiveFilters
                ? "Tidak ada tiket yang cocok"
                : "Belum ada permintaan"
            }
            description={
              hasActiveFilters
                ? "Ubah kata kunci atau reset filter untuk melihat semua tiket."
                : "Antrean publikasi saat ini masih kosong."
            }
            actionLabel={hasActiveFilters ? "Reset Filter" : "Buat Request"}
            actionHref={hasActiveFilters ? undefined : "/request"}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <ul
            role="list"
            aria-label="Daftar tiket permintaan desain"
            className="divide-y divide-line-subtle border-t border-line-subtle"
          >
            {requests.map((item) => {
              const isExpanded = expandedIds.includes(item.ticketId);
              const isRevision = item.status === "Perlu Revisi Brief";
              const canManageSelf =
                item.status === "Menunggu ACC" ||
                item.status === "Perlu Revisi Brief";
              const canDownload =
                item.status === "Selesai" &&
                isValidExternalUrl(item.gdriveResultUrl);
              const deadlineInfo = getDeadlineBadge(
                item.deadlineAt,
                item.status
              );
              const detailPanelId = `ticket-detail-${item.ticketId}`;

              return (
                <li key={item.ticketId}>
                  {/* Compact Default Row */}
                  <div className="flex flex-col gap-3 py-4 transition-colors hover:bg-surface-2/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div
                      onClick={() => toggleExpanded(item.ticketId)}
                      className="min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="font-mono text-xs font-medium tabular-nums text-ink-muted">
                          {item.ticketId}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-line-strong"
                        >
                          ·
                        </span>
                        <span className="text-xs text-ink-muted">
                          {item.division}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-line-strong"
                        >
                          ·
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            deadlineInfo.tone === "danger"
                              ? "font-medium text-[#991B1B]"
                              : "text-ink-secondary"
                          }`}
                        >
                          {formatDateId(item.deadlineAt)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h2 className="break-words text-sm font-medium text-ink">
                          {item.title}
                        </h2>
                        {isRevision ? (
                          <span className="text-xs font-medium text-[#991B1B]">
                            · Ada catatan revisi
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Right Side: Status + Manage/Drive + Detail Toggle */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                      <StatusBadge status={item.status} size="sm" />

                      {canManageSelf ? (
                        <Link
                          href={`/request/kelola?id=${encodeURIComponent(item.ticketId)}`}
                          className="inline-flex min-h-[34px] items-center rounded-full border border-line-subtle bg-surface-2 px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                        >
                          Revisi / Kelola
                        </Link>
                      ) : null}

                      {canDownload ? (
                        <a
                          href={item.gdriveResultUrl.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
                        >
                          <span>Buka Drive</span>
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => toggleExpanded(item.ticketId)}
                        aria-expanded={isExpanded}
                        aria-controls={detailPanelId}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-line-subtle bg-white px-3 text-xs font-medium text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink"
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
                  </div>

                  {/* Expanded Progressive Disclosure Detail */}
                  {isExpanded ? (
                    <div
                      id={detailPanelId}
                      className="space-y-4 border-t border-line-subtle/70 pb-5 pt-4 text-xs"
                    >
                      {/* Revision Note */}
                      {isRevision ? (
                        <div
                          role="note"
                          aria-label="Catatan revisi PR"
                          className="rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2]/70 px-3.5 py-2.5 text-[#991B1B]"
                        >
                          <p className="font-semibold">Catatan Revisi PR</p>
                          <p className="mt-1 break-words leading-relaxed">
                            {item.prNotes ||
                              "Brief memerlukan kelengkapan tambahan sebelum dapat di-ACC."}
                          </p>
                        </div>
                      ) : item.prNotes ? (
                        <div className="border-l-2 border-line-strong pl-3 text-ink-secondary">
                          <span className="font-medium text-ink">
                            Catatan PR:{" "}
                          </span>
                          <span className="break-words">{item.prNotes}</span>
                        </div>
                      ) : null}

                      {/* Metadata Grid (Strictly No WA/Email/editToken) */}
                      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 md:grid-cols-4">
                        <div>
                          <dt className="text-ink-muted">Format Media</dt>
                          <dd className="mt-0.5 font-medium text-ink">
                            {item.mediaFormat}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-ink-muted">PIC Desainer</dt>
                          <dd className="mt-0.5 font-medium text-ink">
                            {item.picDesigner || "Belum ditugaskan"}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-ink-muted">Pemohon</dt>
                          <dd className="mt-0.5 text-ink">
                            {item.requesterName}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-ink-muted">Masuk Antrean</dt>
                          <dd className="mt-0.5 font-mono tabular-nums text-ink-secondary">
                            {formatDateTimeId(item.submittedAt)}
                          </dd>
                        </div>
                      </dl>

                      {item.dimensionsNote ? (
                        <div>
                          <p className="text-ink-muted">Ukuran &amp; Output</p>
                          <p className="mt-0.5 break-words text-ink-secondary">
                            {item.dimensionsNote}
                          </p>
                        </div>
                      ) : null}

                      {item.copywriting ? (
                        <div>
                          <p className="text-ink-muted">Copywriting</p>
                          <p className="mt-0.5 max-w-[70ch] whitespace-pre-line break-words leading-relaxed text-ink-secondary">
                            {item.copywriting}
                          </p>
                        </div>
                      ) : null}

                      {item.status === "Selesai" && !canDownload ? (
                        <p className="text-ink-muted">
                          Tautan Google Drive hasil akhir belum tersedia.
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
