"use client";

import { REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import type { MonthlyStatsResponse } from "@/types/reqpr";

interface StatsBarChartsProps {
  stats: MonthlyStatsResponse;
}

export function StatsBarCharts({ stats }: StatsBarChartsProps) {
  const maxDivisionTotal = Math.max(
    1,
    ...stats.byDivision.map((row) => row.total)
  );
  const maxPicTotal = Math.max(
    1,
    ...stats.byPic.map((row) => row.totalCount)
  );

  const sortedDivisions = [...stats.byDivision].sort(
    (a, b) => b.total - a.total || a.division.localeCompare(b.division)
  );

  const sortedPics = [...stats.byPic].sort(
    (a, b) =>
      b.activeCount - a.activeCount ||
      b.totalCount - a.totalCount ||
      a.picDesigner.localeCompare(b.picDesigner)
  );

  return (
    <div className="space-y-4">
      {/* Strip Distribusi Status dalam Kartu Putih */}
      <section
        aria-label="Distribusi status seluruh tiket"
        className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-6"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-[-0.015em] text-ink">
            Distribusi Status
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">
            {stats.totalRequests} tiket
          </span>
        </div>

        <div
          className="mt-3.5 flex h-2.5 w-full overflow-hidden rounded-full bg-canvas"
          role="img"
          aria-label="Grafik proporsi status permintaan desain"
        >
          {REQUEST_STATUSES.map((status) => {
            const count = stats.statusCounts[status] ?? 0;
            const widthPct =
              stats.totalRequests > 0 ? (count / stats.totalRequests) * 100 : 0;
            if (widthPct <= 0) return null;
            return (
              <div
                key={status}
                className={`${STATUS_META[status].dotClass} h-full transition-all duration-200`}
                style={{ width: `${widthPct}%` }}
                title={`${status}: ${count} tiket`}
              />
            );
          })}
        </div>

        <dl className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums">
          {REQUEST_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const count = stats.statusCounts[status] ?? 0;
            return (
              <div key={status} className="inline-flex items-center gap-1.5">
                <dt className="inline-flex items-center gap-1.5 text-ink-muted">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{meta.shortLabel}</span>
                </dt>
                <dd className="font-semibold text-ink">{count}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* 2 Grafik Batang Horizontal dalam Kartu Putih */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Grafik 1: Request per Divisi */}
        <section
          aria-labelledby="chart-division-heading"
          className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-6"
        >
          <header className="flex items-baseline justify-between gap-3">
            <h2
              id="chart-division-heading"
              className="text-sm font-semibold tracking-[-0.015em] text-ink"
            >
              Request per Divisi
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full bg-[#15803D]"
                  aria-hidden="true"
                />
                Selesai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full bg-ink"
                  aria-hidden="true"
                />
                Berjalan
              </span>
            </div>
          </header>

          {sortedDivisions.length === 0 ? (
            <p className="py-8 text-xs text-ink-muted">
              Belum ada data divisi.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {sortedDivisions.map((row) => {
                const completedPct = (row.completed / maxDivisionTotal) * 100;
                const inProgressPct = (row.inProgress / maxDivisionTotal) * 100;
                return (
                  <li key={row.division} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <span className="truncate font-medium text-ink">
                        {row.division}
                      </span>
                      <span className="shrink-0 text-ink-muted tabular-nums">
                        {row.completed} selesai ·{" "}
                        <strong className="font-semibold text-ink">
                          {row.total}
                        </strong>
                      </span>
                    </div>

                    <div
                      className="flex h-2 w-full overflow-hidden rounded-full bg-canvas"
                      role="img"
                      aria-label={`${row.division}: ${row.completed} selesai, ${row.inProgress} berjalan, total ${row.total}`}
                    >
                      {row.completed > 0 ? (
                        <div
                          className="h-full bg-[#15803D] transition-all duration-200"
                          style={{ width: `${completedPct}%` }}
                        />
                      ) : null}
                      {row.inProgress > 0 ? (
                        <div
                          className="h-full bg-ink transition-all duration-200"
                          style={{ width: `${inProgressPct}%` }}
                        />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Grafik 2: Beban Kerja per PIC Desainer */}
        <section
          aria-labelledby="chart-pic-heading"
          className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-6"
        >
          <header className="flex items-baseline justify-between gap-3">
            <h2
              id="chart-pic-heading"
              className="text-sm font-semibold tracking-[-0.015em] text-ink"
            >
              Beban Kerja PIC
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full bg-ink"
                  aria-hidden="true"
                />
                Aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full bg-[#65A30D]"
                  aria-hidden="true"
                />
                Selesai
              </span>
            </div>
          </header>

          {sortedPics.length === 0 ? (
            <p className="py-8 text-xs text-ink-muted">
              Belum ada data penugasan PIC.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {sortedPics.map((row) => {
                const activePct = (row.activeCount / maxPicTotal) * 100;
                const completedPct = (row.completedCount / maxPicTotal) * 100;
                const displayName =
                  row.picDesigner.trim() || "Belum Ditugaskan";
                const isUnassigned =
                  !row.picDesigner.trim() ||
                  row.picDesigner.toLowerCase().includes("belum");

                return (
                  <li key={displayName} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <span
                        className={`truncate font-medium ${
                          isUnassigned ? "text-ink-muted" : "text-ink"
                        }`}
                      >
                        {displayName}
                      </span>
                      <span className="shrink-0 text-ink-muted tabular-nums">
                        {row.activeCount} aktif · {row.completedCount} selesai
                      </span>
                    </div>

                    <div
                      className="flex h-2 w-full overflow-hidden rounded-full bg-canvas"
                      role="img"
                      aria-label={`${displayName}: ${row.activeCount} aktif, ${row.completedCount} selesai, total ${row.totalCount}`}
                    >
                      {row.activeCount > 0 ? (
                        <div
                          className="h-full bg-ink transition-all duration-200"
                          style={{ width: `${activePct}%` }}
                        />
                      ) : null}
                      {row.completedCount > 0 ? (
                        <div
                          className="h-full bg-[#65A30D] transition-all duration-200"
                          style={{ width: `${completedPct}%` }}
                        />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
