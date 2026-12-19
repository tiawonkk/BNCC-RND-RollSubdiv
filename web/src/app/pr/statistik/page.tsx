"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileSpreadsheet, RefreshCw } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  Footer,
  Navbar,
  TableSkeleton,
} from "@/components/shared";
import { formatDateTimeId } from "@/lib/format";
import type {
  EmailNotificationLog,
  MonthlyStatsResponse,
  PRSessionUser,
} from "@/types/reqpr";
import { EmailOutboxPanel } from "@/components/pr/EmailOutboxPanel";
import { PRTeamJobdeskPanel } from "@/components/pr/PRTeamJobdeskPanel";
import { StatsBarCharts } from "@/components/pr/StatsBarCharts";
import { StatsKpiGrid } from "@/components/pr/StatsKpiGrid";
import { formatDataModeLabel } from "@/components/pr/pr-helpers";

interface AuthMeResponse {
  authenticated: boolean;
  user: PRSessionUser | null;
}

interface NotificationsResponse {
  data: EmailNotificationLog[];
  error?: string;
}

export default function PrStatistikPage() {
  const router = useRouter();

  const [user, setUser] = useState<PRSessionUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [stats, setStats] = useState<MonthlyStatsResponse | null>(null);
  const [notifications, setNotifications] = useState<EmailNotificationLog[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadAnalytics = useCallback(
    async (options?: { refresh?: boolean }) => {
      const manualRefresh = Boolean(options?.refresh);
      if (manualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const statsUrl = manualRefresh ? "/api/stats?refresh=1" : "/api/stats";
        const [statsRes, notifRes] = await Promise.all([
          fetch(statsUrl, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }),
          fetch("/api/notifications", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }),
        ]);

        if (statsRes.status === 401 || notifRes.status === 401) {
          router.replace("/pr/login");
          return;
        }

        if (!statsRes.ok) {
          const errBody = (await statsRes.json().catch(() => ({}))) as {
            error?: string;
          };
          setErrorMessage(
            errBody.error || "Gagal memuat ringkasan statistik PR."
          );
          return;
        }

        const statsJson = (await statsRes.json()) as MonthlyStatsResponse;
        setStats(statsJson);

        if (notifRes.ok) {
          const notifJson = (await notifRes.json()) as NotificationsResponse;
          setNotifications(Array.isArray(notifJson.data) ? notifJson.data : []);
        } else {
          setNotifications([]);
        }
      } catch {
        setErrorMessage(
          "Tidak dapat menghubungi layanan statistik & notifikasi PR. Periksa koneksi lalu coba lagi."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    let active = true;
    async function verifyAndLoad() {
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
        await loadAnalytics({ refresh: false });
      } catch {
        if (active) {
          router.replace("/pr/login");
        }
      }
    }
    void verifyAndLoad();
    return () => {
      active = false;
    };
  }, [loadAnalytics, router]);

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

  const modeBadge = formatDataModeLabel(stats?.dataMode);

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar variant="pr" />
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-10">
          <div className="space-y-2">
            <div className="h-7 w-40 animate-pulse rounded-lg bg-white" />
            <div className="h-4 w-56 animate-pulse rounded-lg bg-white" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-line-subtle bg-white"
              />
            ))}
          </div>
          <div className="rounded-2xl border border-line-subtle bg-white p-6">
            <TableSkeleton rows={5} />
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

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header Ringkas */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/pr"
              className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Antrean PR</span>
            </Link>

            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-ink">
              Statistik &amp; Tim PR
            </h1>

            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink-muted tabular-nums">
              <span>
                {stats?.generatedAt
                  ? `Diperbarui ${formatDateTimeId(stats.generatedAt)}`
                  : "Rekap KPI, Jobdesk Tim & Outbox Email"}
              </span>
              {stats ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{modeBadge.label}</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadAnalytics({ refresh: true })}
              disabled={isRefreshing || isLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line-subtle bg-white px-3.5 text-xs font-medium text-ink-secondary shadow-[0_1px_2px_rgba(17,24,39,0.03)] transition-colors duration-150 hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Memuat..." : "Refresh"}</span>
            </button>

            <a
              href="/api/export/xlsx"
              download
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-white shadow-[0_1px_2px_rgba(17,24,39,0.06)] transition-colors duration-150 hover:bg-neutral-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh XLSX</span>
            </a>
          </div>
        </header>

        {/* Konten Utama */}
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-2xl border border-line-subtle bg-white"
                />
              ))}
            </div>
            <div className="rounded-2xl border border-line-subtle bg-white p-6">
              <TableSkeleton rows={5} />
            </div>
          </div>
        ) : errorMessage ? (
          <div className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
            <ErrorState
              title="Gagal memuat statistik & log email"
              message={errorMessage}
              onRetry={() => loadAnalytics({ refresh: true })}
            />
          </div>
        ) : !stats || stats.totalRequests === 0 ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
              <EmptyState
                title="Belum ada data statistik"
                description="KPI dan beban kerja PIC akan terhitung otomatis setelah permintaan masuk."
                actionLabel="Buka Antrean PR"
                actionHref="/pr"
              />
            </div>
            <PRTeamJobdeskPanel />
            <EmailOutboxPanel notifications={notifications} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* 4 Kartu KPI (F10) */}
            <StatsKpiGrid
              kpi={stats.kpi}
              totalRequests={stats.totalRequests}
            />

            {/* Distribusi Status + 2 Grafik Batang Horizontal */}
            <StatsBarCharts stats={stats} />

            {/* Daftar Jobdesk Tiap Anggota Tim PR */}
            <PRTeamJobdeskPanel picStats={stats.byPic} />

            {/* Outbox Email F9 (5 Pemicu) */}
            <EmailOutboxPanel notifications={notifications} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
