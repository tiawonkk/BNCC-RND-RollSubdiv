"use client";

import type { MonthlyStatsResponse } from "@/types/reqpr";

interface StatsKpiGridProps {
  kpi: MonthlyStatsResponse["kpi"];
  totalRequests: number;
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

  const items = [
    {
      label: "Adopsi Portal Web",
      value: `${formatNumber(kpi.webAdoptionRatePct)}%`,
      meta: `Target >= ${kpi.webAdoptionTargetPct}% · ${totalRequests} tiket`,
      met: webMet,
    },
    {
      label: "Median Submit → ACC",
      value: `${formatNumber(kpi.medianTriageHours)} jam`,
      meta: `Target <= ${kpi.triageTargetHours} jam kerja`,
      met: triageMet,
    },
    {
      label: "Link GDrive Valid",
      value: `${formatNumber(kpi.completedWithValidGdrivePct)}%`,
      meta: `Target ${kpi.completedGdriveTargetPct}% (${kpi.completedCount} selesai)`,
      met: gdriveMet,
    },
    {
      label: "Ketepatan Deadline",
      value: `${formatNumber(kpi.onTimeCompletionRatePct)}%`,
      meta: `${kpi.onTimeCompletedCount}/${kpi.completedCount} tepat waktu`,
      met: onTimeMet,
    },
  ] as const;

  return (
    <section aria-label="Empat indikator kinerja utama bulanan PR">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink-muted">{item.label}</p>
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  item.met
                    ? "bg-[#D9F99D] text-[#1A2E05]"
                    : "bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {item.met ? "Tercapai" : "Pantau"}
              </span>
            </div>

            <p className="mt-2.5 text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
              {item.value}
            </p>
            <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
              {item.meta}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
