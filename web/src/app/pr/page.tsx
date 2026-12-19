"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  X,
} from "lucide-react";
import { Footer, Navbar, TableSkeleton } from "@/components/shared";
import { formatDateTimeId } from "@/lib/format";
import type {
  DesignRequest,
  EmailNotificationLog,
  PRSessionUser,
  RequestStatus,
} from "@/types/reqpr";
import { PRTeamJobdeskPanel } from "@/components/pr/PRTeamJobdeskPanel";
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

type PrWorkspaceTab = "queue" | "team";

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

  const [activeTab, setActiveTab] = useState<PrWorkspaceTab>("queue");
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
          "Gagal menghubungi API antrean PR. Periksa koneksi lalu coba lagi."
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

  function handleSelectTeamMember(memberName: string) {
    setFilters((prev) => ({ ...prev, pic: memberName }));
    setActiveTab("queue");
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
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-10">
          <div className="space-y-2">
            <div className="h-7 w-40 animate-pulse rounded-lg bg-white" />
            <div className="h-4 w-56 animate-pulse rounded-lg bg-white" />
          </div>
          <div className="rounded-2xl border border-line-subtle bg-white p-6">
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

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header Dashboard PR */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">
                Dashboard Tim PR
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted tabular-nums">
                <span>
                  Sinkron{" "}
                  {lastSyncedAt ? formatDateTimeId(lastSyncedAt) : "Memuat..."}
                </span>
                <span aria-hidden="true">·</span>
                <span>{modeBadge.label}</span>
                {isCached ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Cache</span>
                  </>
                ) : null}
              </p>
            </div>

            {/* Pill Toggle Ringan: Antrean | Tim & Jobdesk PR */}
            <div
              role="tablist"
              aria-label="Tampilan Dashboard Tim PR"
              className="inline-flex items-center gap-1 rounded-full border border-line-subtle bg-white p-1 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
            >
              <button
                type="button"
                role="tab"
                id="tab-pr-queue"
                aria-selected={activeTab === "queue"}
                aria-controls="panel-pr-queue"
                onClick={() => setActiveTab("queue")}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors duration-150 ${
                  activeTab === "queue"
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <span>Antrean</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    activeTab === "queue"
                      ? "bg-[#D9F99D] text-[#1A2E05]"
                      : "bg-canvas text-ink-secondary"
                  }`}
                >
                  {requests.length}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                id="tab-pr-team"
                aria-selected={activeTab === "team"}
                aria-controls="panel-pr-team"
                onClick={() => setActiveTab("team")}
                className={`inline-flex min-h-[34px] items-center rounded-full px-4 text-xs font-medium transition-colors duration-150 ${
                  activeTab === "team"
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Tim &amp; Jobdesk PR
              </button>
            </div>
          </div>

          {/* 3 Tombol Aksi Ringan */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fetchRequests({ refresh: true })}
              disabled={isRefreshing || isLoadingQueue}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink-secondary shadow-[0_1px_2px_rgba(17,24,39,0.03)] transition-colors duration-150 hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Sinkron..." : "Refresh"}</span>
            </button>

            <a
              href="/api/export/xlsx"
              download
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink-secondary shadow-[0_1px_2px_rgba(17,24,39,0.03)] transition-colors duration-150 hover:border-line-strong hover:text-ink"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh XLSX</span>
            </a>

            <Link
              href="/pr/statistik"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-white shadow-[0_1px_2px_rgba(17,24,39,0.06)] transition-colors duration-150 hover:bg-neutral-800"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Statistik &amp; Outbox</span>
            </Link>
          </div>
        </header>

        {/* Banner Notifikasi Sukses + Info Email F9 */}
        {saveToast ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start justify-between gap-3 rounded-2xl border border-[#84CC16]/45 bg-[#D9F99D]/30 px-4 py-3.5 text-xs text-[#1A2E05] shadow-[0_1px_2px_rgba(17,24,39,0.03)]"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#4D7C0F]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p>
                  <span className="font-mono font-semibold tabular-nums">
                    {saveToast.ticketId}
                  </span>{" "}
                  diperbarui ke{" "}
                  <strong className="font-semibold">{saveToast.status}</strong>.
                </p>
                {saveToast.notification ? (
                  <p className="text-[#365314]">
                    {saveToast.notification.deliveryMode === "SMTP_SENT"
                      ? "Email terkirim"
                      : "Email tercatat di Outbox"}{" "}
                    untuk{" "}
                    <span className="font-mono">
                      {saveToast.notification.recipientEmail}
                    </span>
                    {saveToast.status === "Perlu Revisi Brief"
                      ? " (beserta Magic Link revisi brief)"
                      : saveToast.status === "Selesai"
                        ? " (beserta link hasil Google Drive)"
                        : ""}{" "}
                    ·{" "}
                    <Link
                      href="/pr/statistik#email-outbox"
                      className="font-semibold underline underline-offset-2 hover:text-ink"
                    >
                      Lihat Outbox Email
                    </Link>
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSaveToast(null)}
              aria-label="Tutup notifikasi"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#1A2E05] transition-colors hover:bg-[#1A2E05]/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Konten Tab: Antrean vs Tim & Jobdesk PR */}
        {activeTab === "queue" ? (
          <div
            id="panel-pr-queue"
            role="tabpanel"
            aria-labelledby="tab-pr-queue"
            className="space-y-4"
          >
            {/* Strip Pill Status */}
            {isLoadingQueue ? (
              <div aria-hidden="true" className="flex gap-2 overflow-x-auto pb-1">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-white"
                  />
                ))}
              </div>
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

            {/* Kartu Putih Utama: Filter Bar + Tabel Antrean */}
            <div className="overflow-hidden rounded-2xl border border-line-subtle bg-white shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
              <QueueFilterBar
                filters={filters}
                filteredCount={filteredRequests.length}
                totalCount={requests.length}
                activeFilterCount={activeFilterCount}
                onChange={handleFilterChange}
                onReset={handleResetFilters}
              />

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
            </div>
          </div>
        ) : (
          <div
            id="panel-pr-team"
            role="tabpanel"
            aria-labelledby="tab-pr-team"
          >
            <PRTeamJobdeskPanel
              requests={requests}
              onSelectMember={handleSelectTeamMember}
            />
          </div>
        )}
      </main>

      {/* Slide-over Drawer Triage (F5, F6, F8) */}
      <RequestTriageDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onSaved={handleRequestSaved}
      />

      <Footer />
    </div>
  );
}
