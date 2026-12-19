"use client";

import { Layers, Users } from "lucide-react";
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
    <div className="space-y-6">
      {/* Strip Distribusi 5 Status Saat Ini */}
      <section
        aria-label="Distribusi status seluruh tiket"
        className="rounded-xl border border-line-subtle bg-surface-1 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-[-0.01em] text-ink">
              Distribusi Status Pipeline Saat Ini
            </h2>
            <p className="text-xs text-ink-muted">
              Komposisi seluruh {stats.totalRequests} tiket berdasarkan 5 status
              baku.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-ink-secondary tabular-nums">
            Total: {stats.totalRequests} tiket
          </span>
        </div>

        {/* Stacked proportional bar */}
        <div
          className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-surface-2"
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

        <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {REQUEST_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const count = stats.statusCounts[status] ?? 0;
            const pct =
              stats.totalRequests > 0
                ? Math.round((count / stats.totalRequests) * 100)
                : 0;
            return (
              <div
                key={status}
                className="flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface-2/50 px-3 py-2"
              >
                <dt className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-ink-secondary">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{meta.shortLabel}</span>
                </dt>
                <dd className="shrink-0 text-xs font-bold text-ink tabular-nums">
                  {count}{" "}
                  <span className="font-normal text-ink-muted">({pct}%)</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* 2 Grafik Batang Pure Tailwind/CSS */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Grafik 1: Total Request per Divisi */}
        <section
          aria-labelledby="chart-division-heading"
          className="rounded-xl border border-line-subtle bg-surface-1 p-5"
        >
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line-subtle pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
                <h2
                  id="chart-division-heading"
                  className="text-base font-bold tracking-[-0.01em] text-ink"
                >
                  Total Request per Divisi
                </h2>
              </div>
              <p className="text-xs text-ink-muted">
                Perbandingan tiket selesai dan sedang berjalan di tiap divisi.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm bg-[#15803D]"
                  aria-hidden="true"
                />
                Selesai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm bg-accent"
                  aria-hidden="true"
                />
                Berjalan
              </span>
            </div>
          </header>

          {sortedDivisions.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Belum ada data distribusi divisi.
            </p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {sortedDivisions.map((row) => {
                const completedPct = (row.completed / maxDivisionTotal) * 100;
                const inProgressPct = (row.inProgress / maxDivisionTotal) * 100;
                return (
                  <li key={row.division} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <span className="truncate font-semibold text-ink">
                        {row.division}
                      </span>
                      <span className="shrink-0 text-ink-muted tabular-nums">
                        <strong className="font-semibold text-[#166534]">
                          {row.completed}
                        </strong>{" "}
                        selesai ·{" "}
                        <strong className="font-semibold text-accent">
                          {row.inProgress}
                        </strong>{" "}
                        berjalan ·{" "}
                        <strong className="font-bold text-ink">
                          {row.total}
                        </strong>{" "}
                        total
                      </span>
                    </div>

                    <div
                      className="flex h-3 w-full overflow-hidden rounded-md bg-surface-2"
                      role="img"
                      aria-label={`${row.division}: ${row.completed} selesai, ${row.inProgress} sedang berjalan, total ${row.total}`}
                    >
                      {row.completed > 0 && (
                        <div
                          className="h-full bg-[#15803D] transition-all duration-200"
                          style={{ width: `${completedPct}%` }}
                        />
                      )}
                      {row.inProgress > 0 && (
                        <div
                          className="h-full bg-accent transition-all duration-200"
                          style={{ width: `${inProgressPct}%` }}
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Grafik 2: Beban Kerja per PIC Desainer PR */}
        <section
          aria-labelledby="chart-pic-heading"
          className="rounded-xl border border-line-subtle bg-surface-1 p-5"
        >
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line-subtle pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-accent" aria-hidden="true" />
                <h2
                  id="chart-pic-heading"
                  className="text-base font-bold tracking-[-0.01em] text-ink"
                >
                  Beban Kerja per PIC Desainer PR
                </h2>
              </div>
              <p className="text-xs text-ink-muted">
                Distribusi tiket aktif yang sedang ditangani dan tiket selesai.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm bg-[#0369A1]"
                  aria-hidden="true"
                />
                Aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm bg-[#15803D]"
                  aria-hidden="true"
                />
                Selesai
              </span>
            </div>
          </header>

          {sortedPics.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Belum ada data penugasan PIC desainer.
            </p>
          ) : (
            <ul className="mt-4 space-y-3.5">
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
                        className={`truncate font-semibold ${
                          isUnassigned ? "italic text-ink-muted" : "text-ink"
                        }`}
                      >
                        {displayName}
                      </span>
                      <span className="shrink-0 text-ink-muted tabular-nums">
                        <strong className="font-semibold text-[#075985]">
                          {row.activeCount}
                        </strong>{" "}
                        aktif ·{" "}
                        <strong className="font-semibold text-[#166534]">
                          {row.completedCount}
                        </strong>{" "}
                        selesai ·{" "}
                        <strong className="font-bold text-ink">
                          {row.totalCount}
                        </strong>{" "}
                        total
                      </span>
                    </div>

                    <div
                      className="flex h-3 w-full overflow-hidden rounded-md bg-surface-2"
                      role="img"
                      aria-label={`${displayName}: ${row.activeCount} aktif, ${row.completedCount} selesai, total ${row.totalCount}`}
                    >
                      {row.activeCount > 0 && (
                        <div
                          className="h-full bg-[#0369A1] transition-all duration-200"
                          style={{ width: `${activePct}%` }}
                        />
                      )}
                      {row.completedCount > 0 && (
                        <div
                          className="h-full bg-[#15803D] transition-all duration-200"
                          style={{ width: `${completedPct}%` }}
                        />
                      )}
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
