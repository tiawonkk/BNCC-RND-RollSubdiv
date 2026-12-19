"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ExternalLink, Mail } from "lucide-react";
import { EmptyState } from "@/components/shared";
import { formatDateTimeId, toRelativeManageHref } from "@/lib/format";
import type { EmailNotificationLog, EmailTriggerStatus } from "@/types/reqpr";

interface EmailOutboxPanelProps {
  notifications: EmailNotificationLog[];
}

type TriggerFilter = "ALL" | EmailTriggerStatus;

const TRIGGER_BADGE_META: Record<
  EmailTriggerStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  "Request Masuk": {
    label: "Request Masuk",
    badgeClass: "bg-[#F3F4F6] text-[#18181B] border-line-strong",
    dotClass: "bg-[#52525B]",
  },
  "Diterima (ACC)": {
    label: "Diterima (ACC)",
    badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#3B82F6]/35",
    dotClass: "bg-[#1D4ED8]",
  },
  "Perlu Revisi Brief": {
    label: "Perlu Revisi Brief",
    badgeClass: "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]/35",
    dotClass: "bg-[#B91C1C]",
  },
  Selesai: {
    label: "Selesai",
    badgeClass: "bg-[#D9F99D] text-[#1A2E05] border-[#84CC16]/45",
    dotClass: "bg-[#4D7C0F]",
  },
  "Tautan Kelola": {
    label: "Tautan Kelola",
    badgeClass: "bg-[#EDE9FE] text-[#5B21B6] border-[#8B5CF6]/35",
    dotClass: "bg-[#6D28D9]",
  },
};

const DELIVERY_MODE_META: Record<
  EmailNotificationLog["deliveryMode"],
  { label: string; badgeClass: string }
> = {
  SMTP_SENT: {
    label: "SMTP Terkirim",
    badgeClass: "bg-[#DCFCE7] text-[#166534] border-[#22C55E]/35",
  },
  DUMMY_LOG: {
    label: "Simulasi Outbox",
    badgeClass: "bg-[#F3F4F6] text-[#52525B] border-line-subtle",
  },
  SMTP_FAILED_FALLBACK: {
    label: "Fallback Outbox",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/35",
  },
};

const FILTER_OPTIONS: ReadonlyArray<{ value: TriggerFilter; label: string }> = [
  { value: "ALL", label: "Semua" },
  { value: "Request Masuk", label: "Masuk" },
  { value: "Diterima (ACC)", label: "ACC" },
  { value: "Perlu Revisi Brief", label: "Revisi" },
  { value: "Selesai", label: "Selesai" },
  { value: "Tautan Kelola", label: "Tautan" },
] as const;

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
      className="rounded-2xl border border-line-subtle bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-6"
    >
      {/* Header Panel Outbox */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink"
            aria-hidden="true"
          >
            <Mail className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <h2
                id="email-outbox-heading"
                className="text-sm font-semibold tracking-[-0.015em] text-ink"
              >
                Outbox Email (F9)
              </h2>
              <span className="text-xs text-ink-muted tabular-nums">
                {notifications.length} log
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Riwayat notifikasi otomatis 5 pemicu ke pemohon.
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter status pemicu notifikasi email"
          className="flex flex-wrap items-center gap-1 rounded-full border border-line-subtle bg-canvas p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = triggerFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTriggerFilter(option.value)}
                className={`inline-flex min-h-[34px] items-center rounded-full px-3 text-xs transition-colors duration-150 ${
                  active
                    ? "bg-ink font-medium text-white"
                    : "font-medium text-ink-muted hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="mt-5">
        {filteredLogs.length === 0 ? (
          <EmptyState
            title="Belum ada log email"
            description={
              triggerFilter === "ALL"
                ? "Notifikasi otomatis tercatat saat tiket masuk, diterima (ACC), perlu revisi brief, selesai, atau permintaan tautan kelola."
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
          <ul className="divide-y divide-line-subtle overflow-hidden rounded-xl border border-line-subtle bg-white">
            {filteredLogs.map((log) => {
              const isExpanded = expandedId === log.id;
              const triggerMeta =
                TRIGGER_BADGE_META[log.triggerStatus] ??
                TRIGGER_BADGE_META["Request Masuk"];
              const deliveryMeta =
                DELIVERY_MODE_META[log.deliveryMode] ??
                DELIVERY_MODE_META.DUMMY_LOG;

              return (
                <li key={log.id}>
                  <button
                    type="button"
                    onClick={() => toggleRow(log.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`email-preview-${log.id}`}
                    className="flex min-h-[52px] w-full flex-col gap-2 px-4 py-3 text-left transition-colors duration-150 hover:bg-surface-2/70 sm:flex-row sm:items-center sm:gap-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <span className="font-mono text-xs font-medium text-ink tabular-nums">
                        {log.ticketId}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${triggerMeta.badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${triggerMeta.dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{triggerMeta.label}</span>
                      </span>
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${deliveryMeta.badgeClass}`}
                      >
                        {deliveryMeta.label}
                      </span>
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
                      className="space-y-3 border-t border-line-subtle bg-surface-2/60 px-4 py-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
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
                        </div>

                        {log.manageUrl ? (
                          <a
                            href={toRelativeManageHref(log.manageUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-neutral-800"
                          >
                            <span>Buka Tautan Kelola</span>
                            <ExternalLink
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                      </div>

                      <div className="rounded-xl border border-line-subtle bg-white p-3.5">
                        <p className="text-xs font-semibold text-ink">
                          {log.subject}
                        </p>
                        <p className="mt-1.5 max-w-[70ch] whitespace-pre-wrap break-words text-xs leading-relaxed text-ink-secondary">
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
