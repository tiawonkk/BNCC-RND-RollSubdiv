"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BellRing,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  FolderCheck,
  Link2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Save,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { PR_DESIGNERS, REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import {
  formatDateId,
  formatDateTimeId,
  getDeadlineBadge,
} from "@/lib/format";
import type {
  DesignRequest,
  EmailNotificationLog,
  RequestStatus,
  UpdateRequestInput,
} from "@/types/reqpr";
import {
  buildDemoGdriveUrl,
  buildWhatsAppHref,
  getDeadlineToneClasses,
  isValidGoogleDriveUrl,
} from "./pr-helpers";

interface RequestTriageDrawerProps {
  request: DesignRequest | null;
  onClose: () => void;
  onSaved: (
    updated: DesignRequest,
    notificationTriggered: EmailNotificationLog | null
  ) => void;
}

interface PatchResponse {
  data?: DesignRequest;
  notificationTriggered?: EmailNotificationLog | null;
  error?: string;
  errors?: Record<string, string>;
}

export function RequestTriageDrawer({
  request,
  onClose,
  onSaved,
}: RequestTriageDrawerProps) {
  const [status, setStatus] = useState<RequestStatus>("Menunggu ACC");
  const [picDesigner, setPicDesigner] = useState("");
  const [prNotes, setPrNotes] = useState("");
  const [gdriveResultUrl, setGdriveResultUrl] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Sinkronkan state form setiap kali tiket baru dibuka
  useEffect(() => {
    if (!request) return;
    setStatus(request.status);
    setPicDesigner(request.picDesigner || "");
    setPrNotes(request.prNotes || "");
    setGdriveResultUrl(request.gdriveResultUrl || "");
    setFormError(null);
    setFieldErrors({});
    setCopiedField(null);
  }, [request]);

  // Kunci scroll body dan tangkap tombol Escape saat drawer terbuka
  useEffect(() => {
    if (!request) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [request, isSubmitting, onClose]);

  if (!request) {
    return null;
  }

  const deadlineBadge = getDeadlineBadge(request.deadlineAt, status);
  const waHref = buildWhatsAppHref(request.requesterContact);
  const isRevisionStatus = status === "Perlu Revisi Brief";
  const isDoneStatus = status === "Selesai";
  const willTriggerEmail =
    (status === "Diterima (ACC)" || status === "Selesai") &&
    status !== request.status;

  async function handleCopyText(fieldKey: string, value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? null : prev));
      }, 1800);
    } catch {
      // Abaikan jika browser memblokir clipboard
    }
  }

  function handleFillDemoGdrive() {
    if (!request) return;
    const sampleUrl = buildDemoGdriveUrl(request.ticketId, request.title);
    setGdriveResultUrl(sampleUrl);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.gdriveResultUrl;
      return next;
    });
  }

  function validateForm(): Record<string, string> {
    const errors: Record<string, string> = {};
    const trimmedNotes = prNotes.trim();
    const trimmedGdrive = gdriveResultUrl.trim();

    if (status === "Perlu Revisi Brief" && trimmedNotes.length < 10) {
      errors.prNotes =
        "Alasan revisi brief wajib diisi (minimal 10 karakter) agar pemohon tahu perbaikan yang dibutuhkan.";
    }

    if (status === "Selesai") {
      if (!trimmedGdrive) {
        errors.gdriveResultUrl =
          "Link hasil Google Drive wajib diisi sebelum tiket ditandai Selesai.";
      } else if (!isValidGoogleDriveUrl(trimmedGdrive)) {
        errors.gdriveResultUrl =
          "URL harus berupa tautan Google Drive valid (https://drive.google.com/... atau https://docs.google.com/...).";
      }
    } else if (trimmedGdrive && !isValidGoogleDriveUrl(trimmedGdrive)) {
      errors.gdriveResultUrl =
        "Format tautan tidak valid. Gunakan URL Google Drive resmi (https://drive.google.com/...).";
    }

    return errors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!request) return;

    setFormError(null);
    const localErrors = validateForm();
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError(
        "Periksa kembali kolom yang ditandai sebelum menyimpan perubahan."
      );
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload: UpdateRequestInput = {
        status,
        picDesigner: picDesigner.trim(),
        prNotes: prNotes.trim(),
        gdriveResultUrl: gdriveResultUrl.trim(),
      };

      const response = await fetch(
        `/api/requests/${encodeURIComponent(request.ticketId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        }
      );

      const result = (await response.json().catch(() => ({}))) as PatchResponse;

      if (!response.ok) {
        if (result.errors) {
          setFieldErrors(result.errors);
        }
        setFormError(
          result.error ||
            "Gagal menyimpan perubahan tiket. Periksa validasi dan coba lagi."
        );
        return;
      }

      if (result.data) {
        onSaved(result.data, result.notificationTriggered ?? null);
      }
    } catch {
      setFormError(
        "Koneksi terputus saat menyimpan perubahan. Silakan coba lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="triage-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#18181B]/45 backdrop-blur-[1px] transition-opacity duration-200"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      {/* Panel Slide-over */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-line-subtle bg-surface-1 shadow-2xl">
        {/* Header Sticky */}
        <header className="flex items-start justify-between gap-4 border-b border-line-subtle bg-surface-1 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                {request.ticketId}
              </span>
              <StatusBadge status={request.status} size="sm" />
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getDeadlineToneClasses(
                  deadlineBadge.tone
                )}`}
              >
                {deadlineBadge.label}
              </span>
            </div>
            <h2
              id="triage-drawer-title"
              className="text-lg font-bold leading-snug tracking-[-0.02em] text-ink"
            >
              {request.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup panel tinjauan tiket"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-subtle bg-surface-1 text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {/* Form membungkus body + sticky footer */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Bagian 1: Ringkasan Brief & Metadata */}
            <section aria-label="Detail brief pemohon" className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Detail Brief &amp; Spesifikasi
              </h3>

              <dl className="grid grid-cols-1 gap-3 rounded-xl border border-line-subtle bg-surface-2/50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-muted">Divisi Pemohon</dt>
                  <dd className="mt-0.5 font-semibold text-ink">
                    {request.division}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Deadline Publikasi</dt>
                  <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                    {formatDateId(request.deadlineAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Format Media</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {request.mediaFormat}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Kanal Pengajuan</dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {request.sourceChannel}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-ink-muted">
                    Dimensi / Catatan Teknis
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink-secondary">
                    {request.dimensionsNote || "-"}
                  </dd>
                </div>
              </dl>

              {/* Kontak Internal Pemohon (Khusus PR) */}
              <div className="rounded-xl border border-line-subtle bg-surface-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                    Kontak Internal Pemohon (Khusus Tim PR)
                  </span>
                  <span className="rounded bg-surface-1 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                    Tersembunyi di Portal Publik
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface-1 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[11px] text-ink-muted">
                        WhatsApp ({request.requesterName})
                      </p>
                      <p className="truncate font-mono text-xs font-semibold text-ink tabular-nums">
                        {request.requesterContact}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText("wa", request.requesterContact)
                        }
                        aria-label="Salin nomor WhatsApp pemohon"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        {copiedField === "wa" ? (
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Hubungi via WhatsApp"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-accent transition-colors hover:bg-accent-soft"
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface-1 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[11px] text-ink-muted">
                        Email Pemohon (Notifikasi F9)
                      </p>
                      <p className="truncate font-mono text-xs font-semibold text-ink">
                        {request.requesterEmail}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText("email", request.requesterEmail)
                        }
                        aria-label="Salin email pemohon"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        {copiedField === "email" ? (
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <a
                        href={`mailto:${request.requesterEmail}`}
                        aria-label="Kirim email langsung"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-accent transition-colors hover:bg-accent-soft"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copywriting Utuh */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Copywriting / Teks Desain Utuh
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText("copy", request.copywriting)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-md px-2.5 text-xs font-medium text-accent transition-colors hover:bg-accent-soft"
                  >
                    {copiedField === "copy" ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin Teks</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="max-w-prose whitespace-pre-wrap break-words rounded-lg border border-line-subtle bg-surface-2/60 p-3.5 text-sm leading-relaxed text-ink">
                  {request.copywriting || "-"}
                </div>
              </div>

              {/* Tautan Aset Pemohon */}
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Tautan Aset / Referensi Pemohon
                </span>
                {request.assetDriveUrl ? (
                  <a
                    href={request.assetDriveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[40px] items-center justify-between gap-2 rounded-lg border border-line-subtle bg-surface-1 px-3.5 py-2 text-xs font-medium text-accent transition-colors hover:border-accent hover:bg-accent-soft"
                  >
                    <span className="truncate font-mono">
                      {request.assetDriveUrl}
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <p className="rounded-lg border border-dashed border-line-strong bg-surface-2/40 px-3.5 py-2.5 text-xs text-ink-muted">
                    Pemohon tidak melampirkan tautan folder aset tambahan.
                  </p>
                )}
              </div>

              {/* Riwayat Timestamp */}
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Riwayat Timestamp Tiket
                </span>
                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-lg border border-line-subtle bg-surface-1 p-2.5">
                    <dt className="text-[11px] text-ink-muted">Submit</dt>
                    <dd className="mt-0.5 text-xs font-medium text-ink tabular-nums">
                      {formatDateTimeId(request.submittedAt)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-line-subtle bg-surface-1 p-2.5">
                    <dt className="text-[11px] text-ink-muted">ACC</dt>
                    <dd className="mt-0.5 text-xs font-medium text-ink tabular-nums">
                      {formatDateTimeId(request.acceptedAt)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-line-subtle bg-surface-1 p-2.5">
                    <dt className="text-[11px] text-ink-muted">Selesai</dt>
                    <dd className="mt-0.5 text-xs font-medium text-ink tabular-nums">
                      {formatDateTimeId(request.completedAt)}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-line-subtle bg-surface-1 p-2.5">
                    <dt className="text-[11px] text-ink-muted">Update</dt>
                    <dd className="mt-0.5 text-xs font-medium text-ink tabular-nums">
                      {formatDateTimeId(request.updatedAt)}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Garis pemisah */}
            <hr className="border-line-subtle" />

            {/* Bagian 2: Form Aksi Triage, Penugasan & Hasil Akhir (F5, F6, F8) */}
            <section
              aria-label="Aksi triage dan pembaruan status PR"
              className="space-y-5"
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Triage PR, Penugasan PIC &amp; Tautan Hasil (F5 · F6 · F8)
              </h3>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-[#EF4444]/40 bg-[#FEE2E2] px-3.5 py-3 text-sm text-[#991B1B]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              )}

              {/* Aksi Cepat Ubah Status */}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-ink">
                  Status Permintaan
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {REQUEST_STATUSES.map((optionStatus) => {
                    const meta = STATUS_META[optionStatus];
                    const selected = status === optionStatus;
                    return (
                      <button
                        key={optionStatus}
                        type="button"
                        aria-pressed={selected}
                        disabled={isSubmitting}
                        onClick={() => {
                          setStatus(optionStatus);
                          setFormError(null);
                          setFieldErrors({});
                        }}
                        className={`flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
                          selected
                            ? "border-accent bg-accent-soft text-accent ring-1 ring-accent"
                            : "border-line-strong bg-surface-1 text-ink-secondary hover:bg-surface-2 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.status && (
                  <p className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.status}
                  </p>
                )}

                {willTriggerEmail && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#3B82F6]/35 bg-[#EFF6FF] px-3 py-2.5 text-xs text-[#1E40AF]">
                    <BellRing
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Menyimpan status{" "}
                      <strong className="font-semibold">{status}</strong> akan
                      otomatis mencatat notifikasi email (F9) ke{" "}
                      <span className="font-mono">{request.requesterEmail}</span>.
                    </span>
                  </div>
                )}
              </fieldset>

              {/* Dropdown Penugasan PIC Desainer (F8) */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-pic-designer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                >
                  <UserCheck className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  <span>Penugasan PIC Desainer (F8)</span>
                </label>
                <select
                  id="drawer-pic-designer"
                  value={picDesigner}
                  onChange={(e) => setPicDesigner(e.target.value)}
                  disabled={isSubmitting}
                  className="min-h-[44px] w-full rounded-lg border border-line-strong bg-surface-1 px-3.5 text-sm text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent disabled:bg-surface-2"
                >
                  <option value="">Belum Ditugaskan</option>
                  {PR_DESIGNERS.map((designer) => (
                    <option key={designer} value={designer}>
                      {designer}
                    </option>
                  ))}
                </select>
                {fieldErrors.picDesigner && (
                  <p className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.picDesigner}
                  </p>
                )}
              </div>

              {/* Catatan / Alasan Revisi (F5) */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="drawer-pr-notes"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                  >
                    <MessageSquare
                      className="h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                    <span>Catatan PR / Alasan Revisi (F5)</span>
                  </label>
                  {isRevisionStatus ? (
                    <span className="rounded bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-semibold text-[#991B1B]">
                      Wajib diisi untuk Perlu Revisi Brief
                    </span>
                  ) : (
                    <span className="text-xs text-ink-muted">Opsional</span>
                  )}
                </div>
                <textarea
                  id="drawer-pr-notes"
                  rows={3}
                  value={prNotes}
                  onChange={(e) => {
                    setPrNotes(e.target.value);
                    if (fieldErrors.prNotes) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.prNotes;
                        return next;
                      });
                    }
                  }}
                  disabled={isSubmitting}
                  aria-required={isRevisionStatus}
                  aria-invalid={Boolean(fieldErrors.prNotes)}
                  placeholder={
                    isRevisionStatus
                      ? "Tuliskan detail kekurangan brief (misal: akses folder Drive masih terkunci, logo PNG belum dilampirkan, atau copywriting belum final)..."
                      : "Catatan progres produksi, koordinasi koordinator, atau informasi untuk pemohon..."
                  }
                  className={`w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent disabled:bg-surface-2 ${
                    fieldErrors.prNotes
                      ? "border-[#EF4444]"
                      : "border-line-strong hover:border-ink-muted"
                  }`}
                />
                {fieldErrors.prNotes && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#991B1B]"
                  >
                    {fieldErrors.prNotes}
                  </p>
                )}
              </div>

              {/* Link Hasil Google Drive (F6) */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="drawer-gdrive-result"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                  >
                    <FolderCheck
                      className="h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                    <span>Link Hasil Google Drive (F6)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {isDoneStatus && (
                      <span className="rounded bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
                        Wajib untuk Selesai
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleFillDemoGdrive}
                      disabled={isSubmitting}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-line-strong bg-surface-2 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent-soft disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Isi Contoh Link GDrive</span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    id="drawer-gdrive-result"
                    type="url"
                    value={gdriveResultUrl}
                    onChange={(e) => {
                      setGdriveResultUrl(e.target.value);
                      if (fieldErrors.gdriveResultUrl) {
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.gdriveResultUrl;
                          return next;
                        });
                      }
                    }}
                    disabled={isSubmitting}
                    aria-required={isDoneStatus}
                    aria-invalid={Boolean(fieldErrors.gdriveResultUrl)}
                    placeholder="https://drive.google.com/drive/folders/..."
                    className={`min-h-[44px] flex-1 rounded-lg border bg-surface-1 px-3.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent disabled:bg-surface-2 ${
                      fieldErrors.gdriveResultUrl
                        ? "border-[#EF4444]"
                        : "border-line-strong hover:border-ink-muted"
                    }`}
                  />
                  {isValidGoogleDriveUrl(gdriveResultUrl) && (
                    <a
                      href={gdriveResultUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Buka tautan hasil Google Drive di tab baru"
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-surface-1 px-3 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent-soft"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Buka</span>
                    </a>
                  )}
                </div>

                {fieldErrors.gdriveResultUrl ? (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#991B1B]"
                  >
                    {fieldErrors.gdriveResultUrl}
                  </p>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Gunakan tautan folder/file resmi{" "}
                    <code className="font-mono text-ink-secondary">
                      https://drive.google.com/...
                    </code>{" "}
                    dengan izin lihat publik internal.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Sticky Footer */}
          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line-subtle bg-surface-2/60 px-5 py-4 sm:px-6">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
