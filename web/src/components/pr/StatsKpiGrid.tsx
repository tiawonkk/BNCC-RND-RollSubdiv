"use client";

import {
  CalendarCheck2,
  Clock4,
  FolderCheck,
  Globe,
} from "lucide-react";
import type { MonthlyStatsResponse } from "@/types/reqpr";

interface StatsKpiGridProps {
  kpi: MonthlyStatsResponse["kpi"];
  totalRequests: number;
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function formatNumber(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(decimals);
}

export function StatsKpiGrid({ kpi, totalRequests }: StatsKpiGridProps) {
  const webMet = kpi.webAdoptionRatePct >= kpi.webAdoptionTargetPct;
  const triageMet = kpi.medianTriageHours <= kpi.triageTargetHours;
  const gdriveMet =
    kpi.completedCount === 0 ||
    kpi.completedWithValidGdrivePct >= kpi.completedGdriveTargetPct;
  const onTimeMet = kpi.onTimeCompletionRatePct >= 85;

  const triageBarWidth =
    kpi.triageTargetHours > 0
      ? clampPct((kpi.medianTriageHours / (kpi.triageTargetHours * 1.5)) * 100)
      : 0;

  return (
    <section aria-label="Empat indikator kinerja utama bulanan PR">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Adopsi Portal Web */}
        <article className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-1 p-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <Globe className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Request via Portal Web</span>
              </div>
              <span
                className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  webMet
                    ? "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                    : "border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {webMet ? "Sesuai Target" : "Di Bawah Target"}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                {formatNumber(kpi.webAdoptionRatePct)}%
              </p>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                Target &gt;= {kpi.webAdoptionTargetPct}%
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  webMet ? "bg-[#15803D]" : "bg-[#B45309]"
                }`}
                style={{ width: `${clampPct(kpi.webAdoptionRatePct)}%` }}
              />
              <div
                className="absolute bottom-0 top-0 w-0.5 bg-ink"
                style={{ left: `${clampPct(kpi.webAdoptionTargetPct)}%` }}
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-ink-muted tabular-nums">
              Dari total {totalRequests} request masuk pada periode aktif.
            </p>
          </div>
        </article>

        {/* KPI 2: Median Waktu Submit -> ACC */}
        <article className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-1 p-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <Clock4 className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Median Submit → ACC</span>
              </div>
              <span
                className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  triageMet
                    ? "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                    : "border-[#EF4444]/40 bg-[#FEE2E2] text-[#991B1B]"
                }`}
              >
                {triageMet ? "Sesuai SLA" : "Melebihi SLA"}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                {formatNumber(kpi.medianTriageHours)} jam
              </p>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                Target &lt;= {kpi.triageTargetHours} jam kerja
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  triageMet ? "bg-accent" : "bg-[#B91C1C]"
                }`}
                style={{ width: `${triageBarWidth}%` }}
              />
              <div
                className="absolute bottom-0 top-0 w-0.5 bg-ink"
                style={{ left: "66.67%" }}
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-ink-muted tabular-nums">
              {formatNumber(kpi.triageWithinTargetPct, 0)}% tiket yang di-ACC
              memenuhi batas &lt;= {kpi.triageTargetHours} jam.
            </p>
          </div>
        </article>

        {/* KPI 3: Tiket Selesai dengan Link GDrive Valid */}
        <article className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-1 p-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <FolderCheck
                  className="h-4 w-4 text-accent"
                  aria-hidden="true"
                />
                <span>Link GDrive Valid (Selesai)</span>
              </div>
              <span
                className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  gdriveMet
                    ? "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                    : "border-[#EF4444]/40 bg-[#FEE2E2] text-[#991B1B]"
                }`}
              >
                {gdriveMet ? "Teraudit 100%" : "Perlu Audit Link"}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                {formatNumber(kpi.completedWithValidGdrivePct)}%
              </p>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                Target {kpi.completedGdriveTargetPct}%
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  gdriveMet ? "bg-[#15803D]" : "bg-[#B91C1C]"
                }`}
                style={{
                  width: `${clampPct(kpi.completedWithValidGdrivePct)}%`,
                }}
              />
            </div>
            <p className="text-xs text-ink-muted tabular-nums">
              {kpi.completedCount} tiket Selesai memiliki tautan arsip Google
              Drive resmi.
            </p>
          </div>
        </article>

        {/* KPI 4: Ketepatan Penyelesaian Deadline */}
        <article className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-1 p-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <CalendarCheck2
                  className="h-4 w-4 text-accent"
                  aria-hidden="true"
                />
                <span>Ketepatan Deadline</span>
              </div>
              <span
                className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  onTimeMet
                    ? "border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]"
                    : "border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {kpi.onTimeCompletedCount} / {kpi.completedCount} Tepat Waktu
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                {formatNumber(kpi.onTimeCompletionRatePct)}%
              </p>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                Rasio {kpi.onTimeCompletedCount}/{kpi.completedCount}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  onTimeMet ? "bg-[#15803D]" : "bg-[#B45309]"
                }`}
                style={{ width: `${clampPct(kpi.onTimeCompletionRatePct)}%` }}
              />
            </div>
            <p className="text-xs text-ink-muted tabular-nums">
              {kpi.onTimeCompletedCount} dari {kpi.completedCount} tiket selesai
              sebelum/tepat tenggat.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
