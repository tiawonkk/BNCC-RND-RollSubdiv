"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  Layers,
  MessageSquareWarning,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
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

const DEADLINE_TONE_CLASS: Record<
  "neutral" | "warn" | "danger" | "done",
  string
> = {
  neutral: "bg-surface-2 text-ink-secondary border-line-subtle",
  warn: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40",
  danger: "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]/40",
  done: "bg-[#DCFCE7] text-[#166534] border-[#22C55E]/40",
};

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
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<string>("dummy");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasLoadedOnceRef = useRef(false);

  // Sync if URL query params change (e.g. client navigation to /status?q=REQ-...)
  useEffect(() => {
    const nextQ = searchParams.get("q") ?? "";
    const nextDiv = searchParams.get("division") ?? "";
    const nextStatus = searchParams.get("status") ?? "";
    setQueryInput(nextQ);
    setDebouncedQuery(nextQ);
    setDivision(nextDiv);
    setStatus(nextStatus);
  }, [searchParams]);

  // Debounce text search so typing stays smooth without firing excessive requests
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
        setLastSyncedAt(payload.lastSyncedAt ?? null);
        setDataMode(payload.dataMode ?? "dummy");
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

  const hasActiveFilters = Boolean(
    queryInput.trim() || division || status
  );

  function handleResetFilters() {
    setQueryInput("");
    setDebouncedQuery("");
    setDivision("");
    setStatus("");
  }

  function handleManualRefresh() {
    void fetchRequests(undefined, true);
  }

  return (
    <div className="space-y-6">
      {/* Privacy & Sync Metadata Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line-subtle bg-surface-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-2.5 text-sm text-ink-secondary">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            aria-hidden="true"
          />
          <p className="leading-snug">
            <strong className="font-semibold text-ink">
              Privasi Pemohon Terjaga:
            </strong>{" "}
            Halaman antrean publik tidak menampilkan nomor WhatsApp maupun
            alamat email pribadi pemohon.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center rounded-full border border-line-strong bg-surface-1 px-2.5 py-1 font-mono font-medium text-ink-secondary">
            {dataMode === "google_sheets"
              ? "Google Sheets Live"
              : "Mode Dummy Lokal"}
          </span>
          {lastSyncedAt && (
            <span className="font-mono tabular-nums">
              Sinkron: {formatDateTimeId(lastSyncedAt)}
            </span>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="Filter dan pencarian antrean"
        className="rounded-2xl border border-line-subtle bg-surface-1 p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="md:col-span-5">
            <label
              htmlFor="status-search"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Cari Tiket / Judul / Pemohon
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="status-search"
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Mis. REQ-202612-001, Poster, atau Nadia"
                className="block min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted/75 transition-colors duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
              />
              {queryInput && (
                <button
                  type="button"
                  onClick={() => {
                    setQueryInput("");
                    setDebouncedQuery("");
                  }}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Division Filter */}
          <div className="md:col-span-3">
            <label
              htmlFor="status-division-filter"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Filter Divisi
            </label>
            <select
              id="status-division-filter"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              className="block min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 py-2.5 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
            >
              <option value="">Semua Divisi</option>
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <label
              htmlFor="status-state-filter"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Filter Status
            </label>
            <select
              id="status-state-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus | "")}
              className="block min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3 py-2.5 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent focus:outline-none"
            >
              <option value="">Semua Status</option>
              {REQUEST_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Manual Refresh Button */}
          <div className="flex items-end md:col-span-2">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isLoading || isRefreshing}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:border-accent hover:bg-accent-soft hover:text-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Memuat..." : "Muat Ulang"}</span>
            </button>
          </div>
        </div>

        {/* Result Count & Active Filter Reset */}
        <div
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-subtle pt-3.5 text-xs text-ink-muted"
        >
          <p className="tabular-nums">
            {isLoading ? (
              "Memuat daftar permintaan..."
            ) : (
              <>
                Menampilkan{" "}
                <strong className="font-mono font-semibold text-ink">
                  {requests.length}
                </strong>{" "}
                tiket permintaan
                {hasActiveFilters ? " sesuai filter aktif" : " terbaru"}.
              </>
            )}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 font-semibold text-accent transition-colors hover:bg-accent-soft hover:text-accent-hover"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Semua Filter
            </button>
          )}
        </div>
      </section>

      {/* Data States: Loading / Error / Empty / Results */}
      {isLoading ? (
        <CardSkeleton rows={4} />
      ) : errorMessage ? (
        <ErrorState
          title="Gagal Memuat Antrean Publik"
          message={errorMessage}
          onRetry={handleManualRefresh}
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "Tidak Ada Tiket yang Cocok"
              : "Belum Ada Request Desain"
          }
          description={
            hasActiveFilters
              ? "Tidak ditemukan permintaan yang sesuai dengan kata kunci, divisi, atau status yang dipilih. Reset filter di atas atau ajukan permintaan baru."
              : "Antrean permintaan publikasi saat ini masih kosong. Ajukan permintaan desain pertama Anda tanpa login."
          }
          actionLabel="Buat Request Desain"
          actionHref="/request"
        />
      ) : (
        <>
          {/* Mobile & Tablet Card View (360px - 1023px) */}
          <div className="space-y-4 lg:hidden" role="list" aria-label="Daftar tiket permintaan">
            {requests.map((item) => {
              const deadlineInfo = getDeadlineBadge(
                item.deadlineAt,
                item.status
              );
              const isRevision = item.status === "Perlu Revisi Brief";
              const canDownload =
                item.status === "Selesai" &&
                isValidExternalUrl(item.gdriveResultUrl);

              return (
                <article
                  key={item.ticketId}
                  role="listitem"
                  className="rounded-2xl border border-line-subtle bg-surface-1 p-4 sm:p-5"
                >
                  {/* Top Row: Ticket ID + StatusBadge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-tight tabular-nums text-accent sm:text-sm">
                      {item.ticketId}
                    </span>
                    <StatusBadge status={item.status} size="sm" />
                  </div>

                  {/* Title & Media Format */}
                  <h3 className="mt-2.5 break-words text-base font-bold leading-snug text-ink">
                    {item.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                    <span className="font-medium text-ink">{item.division}</span>
                    <span aria-hidden="true" className="text-line-strong">
                      /
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                      {item.requesterName}
                    </span>
                  </div>

                  {/* Metadata Grid */}
                  <dl className="mt-3.5 grid grid-cols-1 gap-2.5 rounded-xl border border-line-subtle bg-canvas/80 p-3 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-ink-muted">Format Media</dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-ink">
                        <Layers
                          className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                        <span className="break-words">{item.mediaFormat}</span>
                      </dd>
                    </div>

                    <div>
                      <dt className="text-ink-muted">Deadline &amp; Urgensi</dt>
                      <dd className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-ink">
                          <Calendar
                            className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                            aria-hidden="true"
                          />
                          {formatDateId(item.deadlineAt)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${DEADLINE_TONE_CLASS[deadlineInfo.tone]}`}
                        >
                          {deadlineInfo.label}
                        </span>
                      </dd>
                    </div>

                    <div>
                      <dt className="text-ink-muted">PIC Desainer PR</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {item.picDesigner || "Menunggu penugasan"}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-ink-muted">Masuk Antrean</dt>
                      <dd className="mt-0.5 font-mono tabular-nums text-ink-secondary">
                        {formatDateTimeId(item.submittedAt)}
                      </dd>
                    </div>
                  </dl>

                  {/* PR Revision Highlight Callout */}
                  {isRevision && (
                    <div
                      role="note"
                      aria-label="Catatan revisi dari Tim PR"
                      className="mt-3.5 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                        <MessageSquareWarning
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        Catatan Revisi Brief dari Tim PR
                      </div>
                      <p className="mt-1.5 break-words leading-relaxed">
                        {item.prNotes ||
                          "Brief memerlukan kelengkapan tambahan. Silakan koordinasikan dengan Tim PR untuk pembaruan materi."}
                      </p>
                    </div>
                  )}

                  {/* Subtle PR Note for non-revision statuses */}
                  {!isRevision && item.prNotes && (
                    <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-xs leading-relaxed text-ink-secondary">
                      <span className="font-semibold text-ink">
                        Catatan PR:
                      </span>{" "}
                      {item.prNotes}
                    </p>
                  )}

                  {/* Google Drive Final Result Action */}
                  {canDownload && (
                    <div className="mt-4 border-t border-line-subtle pt-3.5">
                      <a
                        href={item.gdriveResultUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                      >
                        Buka Hasil Google Drive
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Desktop Structured Table View (1024px - 1280px+) */}
          <div className="hidden overflow-hidden rounded-2xl border border-line-subtle bg-surface-1 lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line-subtle bg-surface-2/80 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    <th scope="col" className="w-[175px] px-5 py-3.5">
                      Tiket &amp; Masuk
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Permintaan &amp; Divisi
                    </th>
                    <th scope="col" className="w-[185px] px-5 py-3.5">
                      Deadline
                    </th>
                    <th scope="col" className="w-[190px] px-5 py-3.5">
                      Status &amp; PIC
                    </th>
                    <th scope="col" className="w-[215px] px-5 py-3.5 text-right">
                      Hasil / Tindak Lanjut
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line-subtle text-sm">
                  {requests.map((item) => {
                    const deadlineInfo = getDeadlineBadge(
                      item.deadlineAt,
                      item.status
                    );
                    const isRevision = item.status === "Perlu Revisi Brief";
                    const canDownload =
                      item.status === "Selesai" &&
                      isValidExternalUrl(item.gdriveResultUrl);

                    return (
                      <tr
                        key={item.ticketId}
                        className="align-top transition-colors duration-150 hover:bg-canvas/70"
                      >
                        {/* Ticket & Timestamp */}
                        <td className="px-5 py-4">
                          <div className="font-mono text-sm font-bold tracking-tight tabular-nums text-accent">
                            {item.ticketId}
                          </div>
                          <div className="mt-1 font-mono text-xs tabular-nums text-ink-muted">
                            {formatDateTimeId(item.submittedAt)}
                          </div>
                        </td>

                        {/* Title, Division, Requester, and PR Revision Box */}
                        <td className="min-w-[280px] max-w-[420px] px-5 py-4">
                          <div className="break-words font-semibold leading-snug text-ink">
                            {item.title}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-secondary">
                            <span className="font-medium text-ink">
                              {item.division}
                            </span>
                            <span aria-hidden="true" className="text-line-strong">
                              ·
                            </span>
                            <span>{item.requesterName}</span>
                            <span aria-hidden="true" className="text-line-strong">
                              ·
                            </span>
                            <span className="text-ink-muted">
                              {item.mediaFormat}
                            </span>
                          </div>

                          {isRevision && (
                            <div
                              role="note"
                              aria-label="Catatan revisi dari Tim PR"
                              className="mt-3 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#991B1B]"
                            >
                              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
                                <AlertTriangle
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                Catatan Revisi PR
                              </div>
                              <p className="mt-1 break-words">
                                {item.prNotes ||
                                  "Brief memerlukan kelengkapan materi sebelum dapat di-ACC."}
                              </p>
                            </div>
                          )}

                          {!isRevision && item.prNotes && (
                            <p className="mt-2 break-words text-xs leading-relaxed text-ink-muted">
                              <span className="font-semibold text-ink-secondary">
                                Catatan PR:
                              </span>{" "}
                              {item.prNotes}
                            </p>
                          )}
                        </td>

                        {/* Deadline & Urgency Badge */}
                        <td className="px-5 py-4">
                          <div className="font-mono text-sm font-semibold tabular-nums text-ink">
                            {formatDateId(item.deadlineAt)}
                          </div>
                          <div className="mt-1.5">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${DEADLINE_TONE_CLASS[deadlineInfo.tone]}`}
                            >
                              {deadlineInfo.label}
                            </span>
                          </div>
                        </td>

                        {/* Status & PIC Designer */}
                        <td className="px-5 py-4">
                          <StatusBadge status={item.status} size="sm" />
                          <div className="mt-2 text-xs text-ink-secondary">
                            <span className="text-ink-muted">PIC: </span>
                            <span className="font-medium text-ink">
                              {item.picDesigner || "Belum ditugaskan"}
                            </span>
                          </div>
                        </td>

                        {/* Action Column */}
                        <td className="px-5 py-4 text-right">
                          {canDownload ? (
                            <a
                              href={item.gdriveResultUrl.trim()}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
                            >
                              Buka Hasil Google Drive
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          ) : isRevision ? (
                            <span className="inline-flex items-center rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#991B1B]">
                              Lengkapi Brief ke PR
                            </span>
                          ) : item.status === "Selesai" ? (
                            <span className="text-xs text-ink-muted">
                              Tautan Drive belum tersedia
                            </span>
                          ) : (
                            <span className="text-xs text-ink-muted">
                              {item.status === "Diproses"
                                ? "Sedang dikerjakan PR"
                                : item.status === "Diterima (ACC)"
                                  ? "Masuk antrean produksi"
                                  : "Menunggu review PR"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
