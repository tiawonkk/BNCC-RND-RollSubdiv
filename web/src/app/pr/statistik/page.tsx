"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Database,
  FileSpreadsheet,
  RefreshCw,
} from "lucide-react";
import {
  CardSkeleton,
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
            errBody.error || "Gagal memuat ringkasan statistik bulanan PR."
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
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-16 w-2/3 animate-pulse rounded-xl bg-surface-2" />
          <CardSkeleton rows={4} />
          <div className="rounded-xl border border-line-subtle bg-surface-1 p-5">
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

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header Operasional Statistik */}
        <header className="flex flex-col gap-4 rounded-xl border border-line-subtle bg-surface-1 p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/pr"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line-subtle bg-surface-2/70 px-3 text-xs font-semibold text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kembali ke Antrean PR</span>
              </Link>

              {stats && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold ${
                    modeBadge.isDummy
                      ? "border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]"
                      : "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                  }`}
                >
                  <Database className="h-3 w-3" aria-hidden="true" />
                  <span>{modeBadge.label}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
              Statistik Bulanan PR &amp; Log Notifikasi Email
            </h1>

            <p className="text-xs text-ink-muted tabular-nums">
              Rekap otomatis KPI (F10) &amp; audit Outbox Email (F9)
              {stats?.generatedAt && (
                <>
                  {" "}
                  · Diperbarui:{" "}
                  <strong className="font-semibold text-ink-secondary">
                    {formatDateTimeId(stats.generatedAt)}
                  </strong>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadAnalytics({ refresh: true })}
              disabled={isRefreshing || isLoading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm font-semibold text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? "Memuat Ulang..." : "Muat Ulang"}</span>
            </button>

            <a
              href="/api/export/xlsx"
              download
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Unduh XLSX Master (.xlsx)</span>
            </a>
          </div>
        </header>

        {/* Konten Utama dengan State Loading / Error / Empty / Ready */}
        {isLoading ? (
          <div className="space-y-6">
            <CardSkeleton rows={4} />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="h-64 animate-pulse rounded-xl border border-line-subtle bg-surface-1" />
              <div className="h-64 animate-pulse rounded-xl border border-line-subtle bg-surface-1" />
            </div>
            <div className="rounded-xl border border-line-subtle bg-surface-1 p-5">
              <TableSkeleton rows={5} />
            </div>
          </div>
        ) : errorMessage ? (
          <div className="rounded-xl border border-line-subtle bg-surface-1 p-6">
            <ErrorState
              title="Gagal Memuat Statistik & Log Email"
              message={errorMessage}
              onRetry={() => loadAnalytics({ refresh: true })}
            />
          </div>
        ) : !stats || stats.totalRequests === 0 ? (
          <div className="space-y-6">
            <div className="rounded-xl border border-line-subtle bg-surface-1 p-6">
              <EmptyState
                title="Belum Ada Data Statistik"
                description="Statistik bulanan KPI dan distribusi beban kerja desainer akan otomatis terhitung setelah terdapat permintaan desain masuk."
                actionLabel="Buka Antrean PR"
                actionHref="/pr"
              />
            </div>
            <EmailOutboxPanel notifications={notifications} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* 4 Kartu KPI Utama (F10 & PRD Bagian 5) */}
            <StatsKpiGrid
              kpi={stats.kpi}
              totalRequests={stats.totalRequests}
            />

            {/* Visualisasi Grafik Batang Pure Tailwind/CSS */}
            <StatsBarCharts stats={stats} />

            {/* Panel Outbox Notifikasi Email Otomatis (F9) */}
            <EmailOutboxPanel notifications={notifications} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
