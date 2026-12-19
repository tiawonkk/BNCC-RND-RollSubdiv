"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BellRing,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  RefreshCw,
  X,
} from "lucide-react";
import {
  CardSkeleton,
  Footer,
  Navbar,
  TableSkeleton,
} from "@/components/shared";
import { formatDateTimeId } from "@/lib/format";
import type {
  DesignRequest,
  EmailNotificationLog,
  PRSessionUser,
  RequestStatus,
} from "@/types/reqpr";
import {
  QueueFilterBar,
  type QueueFilterState,
} from "@/components/pr/QueueFilterBar";
import { RequestQueueTable } from "@/components/pr/RequestQueueTable";
import { RequestTriageDrawer } from "@/components/pr/RequestTriageDrawer";
import { StatusSummaryCards } from "@/components/pr/StatusSummaryCards";
import {
  countByStatus,
  formatDataModeLabel,
  getDaysUntilDeadline,
  sortPrQueue,
  UNASSIGNED_PIC_VALUE,
} from "@/components/pr/pr-helpers";

interface AuthMeResponse {
  authenticated: boolean;
  user: PRSessionUser | null;
}

interface RequestsListResponse {
  data: DesignRequest[];
  lastSyncedAt: string;
  dataMode: string;
  cached: boolean;
  error?: string;
}

interface SaveToastState {
  ticketId: string;
  title: string;
  status: RequestStatus;
  notification: EmailNotificationLog | null;
}

const INITIAL_FILTERS: QueueFilterState = {
  q: "",
  division: "",
  status: "",
  pic: "",
  deadline: "all",
};

export default function PrDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<PRSessionUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [requests, setRequests] = useState<DesignRequest[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");
  const [dataMode, setDataMode] = useState<string>("dummy");
  const [isCached, setIsCached] = useState<boolean>(false);

  const [isLoadingQueue, setIsLoadingQueue] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [queueError, setQueueError] = useState<string | null>(null);

  const [filters, setFilters] = useState<QueueFilterState>(INITIAL_FILTERS);
  const [selectedRequest, setSelectedRequest] = useState<DesignRequest | null>(
    null
  );
  const [saveToast, setSaveToast] = useState<SaveToastState | null>(null);

  const fetchRequests = useCallback(
    async (options?: { refresh?: boolean }) => {
      const manualRefresh = Boolean(options?.refresh);
      if (manualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoadingQueue(true);
      }
      setQueueError(null);

      try {
        const params = new URLSearchParams({ scope: "pr" });
        if (manualRefresh) {
          params.set("refresh", "1");
        }
        const response = await fetch(`/api/requests?${params.toString()}`, {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/pr/login");
          return;
        }

        const payload = (await response
          .json()
          .catch(() => null)) as RequestsListResponse | null;

        if (!response.ok || !payload || !Array.isArray(payload.data)) {
          setQueueError(
            payload?.error ||
              "Server mengembalikan respons tidak valid saat memuat antrean PR."
          );
          return;
        }

        setRequests(sortPrQueue(payload.data));
        setLastSyncedAt(payload.lastSyncedAt || new Date().toISOString());
        setDataMode(payload.dataMode || "dummy");
        setIsCached(Boolean(payload.cached));
      } catch {
        setQueueError(
          "Gagal menghubungi API antrean PR. Periksa koneksi lalu klik coba lagi."
        );
      } finally {
        setIsLoadingQueue(false);
        setIsRefreshing(false);
      }
    },
    [router]
  );

  // Cek sesi login Tim PR terlebih dahulu
  useEffect(() => {
    let active = true;
    async function verifySessionAndLoad() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!res.ok) {
          router.replace("/pr/login");
          return;
        }
        const authData = (await res.json()) as AuthMeResponse;
        if (!authData.authenticated || !authData.user) {
          router.replace("/pr/login");
          return;
        }
        if (!active) return;
        setUser(authData.user);
        setIsCheckingAuth(false);
        await fetchRequests({ refresh: false });
      } catch {
        if (active) {
          router.replace("/pr/login");
        }
      }
    }
    void verifySessionAndLoad();
    return () => {
      active = false;
    };
  }, [fetchRequests, router]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      router.replace("/pr/login");
      router.refresh();
    }
  }

  function handleFilterChange(patch: Partial<QueueFilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function handleRequestSaved(
    updated: DesignRequest,
    notificationTriggered: EmailNotificationLog | null
  ) {
    setRequests((prev) => {
      const exists = prev.some((item) => item.ticketId === updated.ticketId);
      const merged = exists
        ? prev.map((item) =>
            item.ticketId === updated.ticketId ? updated : item
          )
        : [updated, ...prev];
      return sortPrQueue(merged);
    });
    setLastSyncedAt(updated.updatedAt || new Date().toISOString());
    setIsCached(false);
    setSelectedRequest(null);
    setSaveToast({
      ticketId: updated.ticketId,
      title: updated.title,
      status: updated.status,
      notification: notificationTriggered,
    });
  }

  const statusCounts = useMemo(() => countByStatus(requests), [requests]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.q.trim()) count += 1;
    if (filters.division) count += 1;
    if (filters.status) count += 1;
    if (filters.pic) count += 1;
    if (filters.deadline !== "all") count += 1;
    return count;
  }, [filters]);

  const filteredRequests = useMemo(() => {
    const query = filters.q.trim().toLowerCase();
    return requests.filter((item) => {
      if (query) {
        const haystack = [
          item.ticketId,
          item.title,
          item.requesterName,
          item.division,
          item.mediaFormat,
          item.picDesigner,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (filters.division && item.division !== filters.division) {
        return false;
      }

      if (filters.status && item.status !== filters.status) {
        return false;
      }

      if (filters.pic) {
        if (filters.pic === UNASSIGNED_PIC_VALUE) {
          if (item.picDesigner.trim() !== "") return false;
        } else if (item.picDesigner !== filters.pic) {
          return false;
        }
      }

      if (filters.deadline !== "all") {
        if (item.status === "Selesai") return false;
        const diffDays = getDaysUntilDeadline(item.deadlineAt);
        if (diffDays === null) return false;
        if (filters.deadline === "urgent_3d" && diffDays > 3) return false;
        if (filters.deadline === "next_7d" && diffDays > 7) return false;
      }

      return true;
    });
  }, [filters, requests]);

  const modeBadge = formatDataModeLabel(dataMode);

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar variant="pr" />
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-16 w-2/3 animate-pulse rounded-xl bg-surface-2" />
          <CardSkeleton rows={5} />
          <div className="rounded-xl border border-line-subtle bg-surface-1 p-5">
            <TableSkeleton rows={6} />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar
        variant="pr"
        prUserName={user?.name}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header Operasional */}
        <header className="flex flex-col gap-4 rounded-xl border border-line-subtle bg-surface-1 p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                Operasional Internal Tim PR
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  modeBadge.isDummy
                    ? "border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]"
                    : "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                }`}
              >
                <Database className="h-3 w-3" aria-hidden="true" />
                <span>{modeBadge.label}</span>
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
              Dashboard Antrean PR Terpusat
            </h1>

            <p className="text-xs text-ink-muted tabular-nums">
              Terakhir sinkron:{" "}
              <strong className="font-semibold text-ink-secondary">
                {lastSyncedAt ? formatDateTimeId(lastSyncedAt) : "Memuat..."}
              </strong>
              {isCached && (
                <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                  Cache Aktif
                </span>
              )}
            </p>
          </div>

          {/* Aksi Operasional */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchRequests({ refresh: true })}
              disabled={isRefreshing || isLoadingQueue}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm font-semibold text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Menyinkronkan..." : "Muat Ulang"}</span>
            </button>

            <a
              href="/api/export/xlsx"
              download
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm font-semibold text-ink-secondary transition-colors duration-150 hover:border-[#15803D]/50 hover:bg-[#DCFCE7]/50 hover:text-[#166534]"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Unduh XLSX Master (.xlsx)</span>
            </a>

            <Link
              href="/pr/statistik"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:translate-y-[0.5px]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Statistik &amp; Email Log</span>
            </Link>
          </div>
        </header>

        {/* Banner Konfirmasi Setelah Update Tiket (+ Info Notifikasi Email F9) */}
        {saveToast && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col gap-3 rounded-xl border border-[#22C55E]/45 bg-[#DCFCE7]/85 p-4 text-[#166534] sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <div className="space-y-1 text-sm">
                <p className="font-semibold">
                  Tiket{" "}
                  <span className="font-mono tabular-nums">
                    {saveToast.ticketId}
                  </span>{" "}
                  ({saveToast.title}) diperbarui ke status{" "}
                  <span className="underline decoration-[#15803D]/50 underline-offset-2">
                    {saveToast.status}
                  </span>
                  .
                </p>

                {saveToast.notification && (
                  <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#14532D]">
                    <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Notifikasi Email Otomatis (F9) terkirim ke log untuk{" "}
                      <span className="font-mono">
                        {saveToast.notification.recipientEmail}
                      </span>{" "}
                      ({saveToast.notification.id}).
                    </span>
                    <Link
                      href="/pr/statistik#email-outbox"
                      className="font-semibold underline underline-offset-2 hover:text-ink"
                    >
                      Lihat Log Email
                    </Link>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSaveToast(null)}
              aria-label="Tutup banner konfirmasi"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-lg text-[#166534] transition-colors hover:bg-[#166534]/10 sm:self-start"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 5 Kartu Ringkasan Status Interaktif */}
        {isLoadingQueue ? (
          <CardSkeleton rows={5} />
        ) : (
          <StatusSummaryCards
            counts={statusCounts}
            totalCount={requests.length}
            activeStatus={filters.status}
            onSelectStatus={(nextStatus) =>
              handleFilterChange({ status: nextStatus })
            }
          />
        )}

        {/* Toolbar Filter F8 */}
        <QueueFilterBar
          filters={filters}
          filteredCount={filteredRequests.length}
          totalCount={requests.length}
          activeFilterCount={activeFilterCount}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Tabel Antrean Terpusat F4 */}
        <RequestQueueTable
          items={filteredRequests}
          totalCount={requests.length}
          isLoading={isLoadingQueue}
          error={queueError}
          hasActiveFilters={activeFilterCount > 0}
          selectedTicketId={selectedRequest?.ticketId ?? null}
          onSelectTicket={(item) => setSelectedRequest(item)}
          onResetFilters={handleResetFilters}
          onRetry={() => fetchRequests({ refresh: true })}
        />
      </main>

      {/* Slide-over Drawer Triage & Update (F5, F6, F8) */}
      <RequestTriageDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onSaved={handleRequestSaved}
      />

      <Footer />
    </div>
  );
}
