"use client";

import Link from "next/link";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import type {
  EmptyStateProps,
  ErrorStateProps,
  SkeletonProps,
} from "@/types/ui";

export function TableSkeleton({ rows = 5 }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat daftar permintaan"
      className="divide-y divide-line-subtle border-y border-line-subtle bg-white"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 py-4"
        >
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-28 animate-pulse rounded bg-neutral-100" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-100" />
          </div>
          <div className="hidden h-4 w-24 animate-pulse rounded bg-neutral-100 sm:block" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-neutral-100" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat data"
      className="divide-y divide-line-subtle border-y border-line-subtle bg-white"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2.5 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="h-3.5 w-28 animate-pulse rounded bg-neutral-100" />
            <div className="h-5 w-24 animate-pulse rounded-full bg-neutral-100" />
          </div>
          <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-100" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-100" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-line-subtle bg-white px-6 py-12 text-center">
      <Inbox className="h-6 w-6 text-ink-muted" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-ink px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
        >
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && !actionHref && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-line-strong bg-white px-4 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Gagal memuat data",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] px-5 py-4 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-semibold text-[#991B1B]">{title}</p>
          <p className="mt-0.5 text-xs text-[#7F1D1D]">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#991B1B]/30 bg-white px-3.5 text-xs font-medium text-[#991B1B] transition-colors hover:bg-[#FEE2E2]/50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      ) : null}
    </div>
  );
}
