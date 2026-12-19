"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { EmptyState, StatusBadge } from "@/components/shared";
import { formatDateTimeId } from "@/lib/format";
import type { EmailNotificationLog } from "@/types/reqpr";

interface EmailOutboxPanelProps {
  notifications: EmailNotificationLog[];
}

type TriggerFilter = "ALL" | "Diterima (ACC)" | "Selesai";

export function EmailOutboxPanel({ notifications }: EmailOutboxPanelProps) {
  const [triggerFilter, setTriggerFilter] = useState<TriggerFilter>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    const sorted = [...notifications].sort((a, b) =>
      b.sentAt.localeCompare(a.sentAt)
    );
    if (triggerFilter === "ALL") return sorted;
    return sorted.filter((log) => log.triggerStatus === triggerFilter);
  }, [notifications, triggerFilter]);

  function toggleRow(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <section
      id="email-outbox"
      aria-labelledby="email-outbox-heading"
      className="border-t border-line-subtle bg-white pt-8"
    >
      {/* Header Panel Outbox Ringkas */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="email-outbox-heading"
            className="text-sm font-semibold tracking-[-0.01em] text-ink"
          >
            Outbox Email (F9)
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">
            {notifications.length} log
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter status pemicu notifikasi email"
          className="flex items-center gap-1"
        >
          {(
            [
              { value: "ALL", label: "Semua" },
              { value: "Diterima (ACC)", label: "ACC" },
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
                className={`inline-flex min-h-[40px] items-center rounded-lg px-3 text-xs transition-colors duration-150 sm:min-h-[36px] ${
                  active
                    ? "bg-surface-2 font-semibold text-ink"
                    : "font-medium text-ink-muted hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="mt-4">
        {filteredLogs.length === 0 ? (
          <EmptyState
            title="Belum ada log email"
            description={
              triggerFilter === "ALL"
                ? "Notifikasi otomatis tercatat saat tiket diubah ke Diterima (ACC) atau Selesai."
                : `Belum ada log email untuk pemicu "${triggerFilter}".`
            }
            actionLabel={
              triggerFilter !== "ALL" ? "Tampilkan Semua" : undefined
            }
            onAction={
              triggerFilter !== "ALL"
                ? () => setTriggerFilter("ALL")
                : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-line-subtle border-y border-line-subtle bg-white">
            {filteredLogs.map((log) => {
              const isExpanded = expandedId === log.id;
              return (
                <li key={log.id}>
                  <button
                    type="button"
                    onClick={() => toggleRow(log.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`email-preview-${log.id}`}
                    className="flex min-h-[48px] w-full flex-col gap-1.5 py-3 text-left transition-colors duration-150 hover:bg-surface-2/60 sm:flex-row sm:items-center sm:gap-3 sm:px-2"
                  >
                    <div className="flex items-center gap-2.5 sm:shrink-0">
                      <span className="font-mono text-xs font-medium text-ink tabular-nums">
                        {log.ticketId}
                      </span>
                      <StatusBadge status={log.triggerStatus} size="sm" />
                    </div>

                    <div className="min-w-0 flex-1 truncate text-xs">
                      <span className="font-medium text-ink">
                        {log.recipientName}
                      </span>
                      <span className="mx-1.5 text-ink-muted" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-ink-muted">{log.subject}</span>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                      <span className="text-xs text-ink-muted tabular-nums">
                        {formatDateTimeId(log.sentAt)}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-ink-muted transition-transform duration-150 ${
                          isExpanded ? "rotate-180 text-ink" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  {isExpanded ? (
                    <div
                      id={`email-preview-${log.id}`}
                      className="space-y-2 pb-4 pt-1 sm:px-2"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                        <span>
                          Kepada:{" "}
                          <span className="font-medium text-ink-secondary">
                            {log.recipientName}
                          </span>{" "}
                          <span className="font-mono">
                            &lt;{log.recipientEmail}&gt;
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{log.division}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{log.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{log.deliveryMode}</span>
                      </div>

                      <div className="border-l-2 border-line-subtle pl-3">
                        <p className="text-xs font-semibold text-ink">
                          {log.subject}
                        </p>
                        <p className="mt-1 max-w-[65ch] whitespace-pre-wrap break-words text-xs leading-relaxed text-ink-secondary">
                          {log.bodyPreview}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
