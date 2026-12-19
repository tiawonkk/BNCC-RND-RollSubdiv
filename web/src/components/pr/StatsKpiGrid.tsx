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
      <div className="grid grid-cols-1 gap-px border-y border-line-subtle bg-line-subtle sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => (
          <article
            key={item.label}
            className={`bg-white py-5 ${
              idx === 0
                ? "sm:pr-6"
                : idx === 1
                  ? "sm:pl-6 lg:px-6"
                  : idx === 2
                    ? "sm:pr-6 lg:px-6"
                    : "sm:pl-6"
            }`}
          >
            <p className="text-xs font-medium text-ink-muted">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
              {item.value}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  item.met ? "bg-[#15803D]" : "bg-[#B45309]"
                }`}
                aria-hidden="true"
              />
              <span>{item.meta}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
