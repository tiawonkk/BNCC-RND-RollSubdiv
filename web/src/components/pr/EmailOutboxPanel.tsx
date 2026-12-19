"use client";

import { useMemo, useState } from "react";
import { MailCheck, Send } from "lucide-react";
import { EmptyState, StatusBadge } from "@/components/shared";
import { formatDateTimeId } from "@/lib/format";
import type { EmailNotificationLog } from "@/types/reqpr";

interface EmailOutboxPanelProps {
  notifications: EmailNotificationLog[];
}

type TriggerFilter = "ALL" | "Diterima (ACC)" | "Selesai";

export function EmailOutboxPanel({ notifications }: EmailOutboxPanelProps) {
  const [triggerFilter, setTriggerFilter] = useState<TriggerFilter>("ALL");

  const filteredLogs = useMemo(() => {
    const sorted = [...notifications].sort((a, b) =>
      b.sentAt.localeCompare(a.sentAt)
    );
    if (triggerFilter === "ALL") return sorted;
    return sorted.filter((log) => log.triggerStatus === triggerFilter);
  }, [notifications, triggerFilter]);

  return (
    <section
      id="email-outbox"
      aria-labelledby="email-outbox-heading"
      className="overflow-hidden rounded-xl border border-line-subtle bg-surface-1"
    >
      {/* Header Panel Outbox */}
      <header className="flex flex-col gap-4 border-b border-line-subtle p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <MailCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2
              id="email-outbox-heading"
              className="text-base font-bold tracking-[-0.01em] text-ink"
            >
              Outbox Notifikasi Email Otomatis (F9)
            </h2>
            <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
              {notifications.length} log
            </span>
          </div>
          <p className="text-xs text-ink-muted">
            Log email dummy yang otomatis terbentuk setiap kali tim PR mengubah
            status tiket ke{" "}
            <strong className="font-semibold text-ink-secondary">
              Diterima (ACC)
            </strong>{" "}
            atau{" "}
            <strong className="font-semibold text-ink-secondary">
              Selesai
            </strong>
            .
          </p>
        </div>

        {/* Filter Status Pemicu */}
        <div
          role="group"
          aria-label="Filter status pemicu notifikasi email"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { value: "ALL", label: "Semua Log" },
              { value: "Diterima (ACC)", label: "Diterima (ACC)" },
              { value: "Selesai", label: "Selesai" },
            ] as const
          ).map((option) => {
            const active = triggerFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTriggerFilter(option.value)}
                className={`inline-flex min-h-[40px] items-center rounded-lg border px-3 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-line-subtle bg-surface-2/60 text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      {filteredLogs.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="Belum Ada Log Notifikasi Email"
            description={
              triggerFilter === "ALL"
                ? "Notifikasi akan tercatat otomatis saat tim PR mengubah status tiket menjadi Diterima (ACC) atau Selesai pada Dashboard Antrean PR."
                : `Belum ada log notifikasi email untuk pemicu status "${triggerFilter}".`
            }
            actionLabel={
              triggerFilter !== "ALL" ? "Tampilkan Semua Log" : undefined
            }
            onAction={
              triggerFilter !== "ALL" ? () => setTriggerFilter("ALL") : undefined
            }
          />
        </div>
      ) : (
        <>
          {/* Tabel Desktop */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-line-subtle bg-surface-2/80 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th scope="col" className="whitespace-nowrap px-4 py-3">
                    Tiket &amp; ID Log
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Penerima
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3">
                    Pemicu
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Subjek &amp; Pratinjau Isi Email
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">
                    Waktu Kirim
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle text-sm">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors duration-150 hover:bg-surface-2/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <div className="font-mono text-xs font-semibold text-ink tabular-nums">
                        {log.ticketId}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-ink-muted tabular-nums">
                        {log.id}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-ink">
                        {log.recipientName}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-ink-secondary">
                        {log.recipientEmail}
                      </div>
                      <div className="mt-0.5 text-xs text-ink-muted">
                        {log.division}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <StatusBadge status={log.triggerStatus} size="sm" />
                      <div className="mt-1.5">
                        <span className="inline-flex items-center gap-1 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted">
                          <Send className="h-2.5 w-2.5" aria-hidden="true" />
                          {log.deliveryMode === "SMTP_READY"
                            ? "SMTP_READY"
                            : "DUMMY_LOG"}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xl px-4 py-3.5 align-top">
                      <p className="font-semibold text-ink">{log.subject}</p>
                      <p className="mt-1 max-w-[65ch] break-words text-xs leading-relaxed text-ink-secondary">
                        {log.bodyPreview}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                      <span className="text-xs font-medium text-ink tabular-nums">
                        {formatDateTimeId(log.sentAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu Responsif Layar Sempit (< lg) */}
          <ul className="divide-y divide-line-subtle lg:hidden">
            {filteredLogs.map((log) => (
              <li key={log.id} className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                      {log.ticketId}
                    </span>
                    <StatusBadge status={log.triggerStatus} size="sm" />
                  </div>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {formatDateTimeId(log.sentAt)}
                  </span>
                </div>

                <div className="text-xs text-ink-secondary">
                  <span className="font-semibold text-ink">
                    {log.recipientName}
                  </span>{" "}
                  (<span className="font-mono">{log.recipientEmail}</span>) ·{" "}
                  {log.division}
                </div>

                <div className="rounded-lg border border-line-subtle bg-surface-2/50 p-3">
                  <p className="text-xs font-semibold text-ink">{log.subject}</p>
                  <p className="mt-1 break-words text-xs leading-relaxed text-ink-secondary">
                    {log.bodyPreview}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span className="font-mono tabular-nums">{log.id}</span>
                  <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono">
                    {log.deliveryMode}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
