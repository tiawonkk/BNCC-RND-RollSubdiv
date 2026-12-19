"use client";

import Link from "next/link";
import { AlertCircle, Inbox, RotateCw } from "lucide-react";
import type {
  EmptyStateProps,
  ErrorStateProps,
  SkeletonProps,
} from "@/types/ui";

export function TableSkeleton({ rows = 5 }: SkeletonProps) {
  const safeRows = Math.max(1, Math.min(rows, 20));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-line-subtle bg-surface-1"
    >
      <span className="sr-only">Memuat data tabel antrean...</span>

      {/* Desktop Table Header Skeleton */}
      <div className="hidden grid-cols-12 items-center gap-4 border-b border-line-subtle bg-surface-2/70 px-5 py-3.5 md:grid">
        <div className="col-span-2 h-3.5 w-20 animate-pulse rounded bg-line-subtle" />
        <div className="col-span-4 h-3.5 w-32 animate-pulse rounded bg-line-subtle" />
        <div className="col-span-2 h-3.5 w-24 animate-pulse rounded bg-line-subtle" />
        <div className="col-span-2 h-3.5 w-20 animate-pulse rounded bg-line-subtle" />
        <div className="col-span-2 h-3.5 w-16 animate-pulse rounded bg-line-subtle" />
      </div>

      {/* Skeleton Rows */}
      <div className="divide-y divide-line-subtle">
        {Array.from({ length: safeRows }).map((_, index) => (
          <div key={index} className="px-4 py-4 sm:px-5">
            {/* Desktop Row */}
            <div className="hidden grid-cols-12 items-center gap-4 md:grid">
              <div className="col-span-2">
                <div className="h-4 w-28 animate-pulse rounded bg-surface-2" />
              </div>
              <div className="col-span-4 space-y-2">
                <div className="h-4 w-11/12 animate-pulse rounded bg-surface-2" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-surface-2/80" />
              </div>
              <div className="col-span-2">
                <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
              </div>
              <div className="col-span-2">
                <div className="h-6 w-24 animate-pulse rounded-full bg-surface-2" />
              </div>
              <div className="col-span-2 flex justify-end">
                <div className="h-8 w-20 animate-pulse rounded-lg bg-surface-2" />
              </div>
            </div>

            {/* Mobile Stacked Row */}
            <div className="space-y-3 md:hidden">
              <div className="flex items-center justify-between gap-3">
                <div className="h-4 w-28 animate-pulse rounded bg-surface-2" />
                <div className="h-6 w-24 animate-pulse rounded-full bg-surface-2" />
              </div>
              <div className="h-4 w-5/6 animate-pulse rounded bg-surface-2" />
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="h-3.5 w-28 animate-pulse rounded bg-surface-2/80" />
                <div className="h-3.5 w-20 animate-pulse rounded bg-surface-2/80" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: SkeletonProps) {
  const safeRows = Math.max(1, Math.min(rows, 12));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat kartu informasi...</span>
      {Array.from({ length: safeRows }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-line-subtle bg-surface-1 p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-3.5 w-24 animate-pulse rounded bg-surface-2" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-surface-2" />
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="h-5 w-4/5 animate-pulse rounded bg-surface-2" />
            <div className="h-4 w-full animate-pulse rounded bg-surface-2/80" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2/80" />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-4">
            <div className="h-3.5 w-24 animate-pulse rounded bg-surface-2" />
            <div className="h-8 w-20 animate-pulse rounded-lg bg-surface-2" />
          </div>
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
    <section
      aria-live="polite"
      className="rounded-2xl border border-dashed border-line-strong bg-surface-1 px-6 py-12 text-center"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-line-subtle bg-surface-2 text-ink-secondary"
      >
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold tracking-[-0.01em] text-ink">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-[56ch] text-sm leading-relaxed text-ink-muted">
        {description}
      </p>

      {actionLabel && actionHref ? (
        <div className="mt-6">
          <Link
            href={actionHref}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-accent-hover active:bg-accent-hover"
          >
            {actionLabel}
          </Link>
        </div>
      ) : actionLabel && onAction ? (
        <div className="mt-6">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-accent-hover active:bg-accent-hover"
          >
            {actionLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function ErrorState({
  title = "Terjadi Kendala Memuat Data",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-white text-[#B91C1C]"
          >
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#7F1D1D]">
              {title}
            </h3>
            <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-[#991B1B]">
              {message}
            </p>
          </div>
        </div>

        {onRetry ? (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#B91C1C] bg-white px-4 py-2 text-sm font-medium text-[#991B1B] transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-[#FEE2E2] active:bg-[#FECACA] sm:w-auto"
            >
              <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
