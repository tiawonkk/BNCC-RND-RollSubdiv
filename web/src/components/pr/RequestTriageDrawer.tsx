"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/shared";
import {
  PR_DESIGNERS,
  PR_TEAM_MEMBERS,
  REQUEST_STATUSES,
  STATUS_META,
} from "@/lib/constants";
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
  getDeadlineTextToneClasses,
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

const STATUS_OPTION_LABEL: Record<RequestStatus, string> = {
  "Menunggu ACC": "Menunggu ACC",
  "Perlu Revisi Brief": "Perlu Revisi Brief",
  "Diterima (ACC)": "Diterima (ACC)",
  Diproses: "Diproses",
  Selesai: "Selesai",
};

export function RequestTriageDrawer({
  request,
  onClose,
  onSaved,
}: RequestTriageDrawerProps) {
  const [status, setStatus] = useState<RequestStatus>("Menunggu ACC");
  const [picDesigner, setPicDesigner] = useState("");
  const [prNotes, setPrNotes] = useState("");
  const [gdriveResultUrl, setGdriveResultUrl] = useState("");

  const [showBriefDetail, setShowBriefDetail] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);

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
    setShowBriefDetail(false);
    setShowTimeline(false);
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
    (status === "Diterima (ACC)" ||
      status === "Perlu Revisi Brief" ||
      status === "Selesai") &&
    status !== request.status;

  const selectedTeamMember = PR_TEAM_MEMBERS.find(
    (member) => member.name === picDesigner
  );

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
        className="fixed inset-0 bg-neutral-900/25 backdrop-blur-[1px] transition-opacity duration-200"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      {/* Panel Slide-over Putih Bersih */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-line-subtle bg-white shadow-xl">
        {/* Header Sticky */}
        <header className="flex items-start justify-between gap-4 border-b border-line-subtle bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                {request.ticketId}
              </span>
              <StatusBadge status={request.status} size="sm" />
              <span
                className={`text-xs tabular-nums ${getDeadlineTextToneClasses(
                  deadlineBadge.tone
                )}`}
              >
                {deadlineBadge.label}
              </span>
            </div>

            <h2
              id="triage-drawer-title"
              className="text-base font-semibold leading-snug tracking-[-0.015em] text-ink"
            >
              {request.title}
            </h2>

            <p className="text-xs text-ink-muted tabular-nums">
              {request.division} · {request.mediaFormat} · Deadline{" "}
              {formatDateId(request.deadlineAt)}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup panel tinjauan tiket"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {/* Form membungkus body + sticky footer */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col bg-white"
          noValidate
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Baris Ringkas Kontak Internal Pemohon */}
            <section
              aria-label="Kontak pemohon"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line-subtle bg-surface-2 px-3.5 py-2.5 text-xs"
            >
              <span className="font-medium text-ink">
                {request.requesterName}
              </span>

              <span className="inline-flex items-center gap-1 text-ink-secondary">
                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 font-mono tabular-nums text-ink-secondary underline-offset-2 hover:text-accent hover:underline"
                  >
                    <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{request.requesterContact}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{request.requesterContact}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyText("wa", request.requesterContact)}
                  aria-label="Salin nomor WhatsApp pemohon"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-white hover:text-ink"
                >
                  {copiedField === "wa" ? (
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </span>

              <span className="inline-flex min-w-0 items-center gap-1 text-ink-secondary">
                <a
                  href={`mailto:${request.requesterEmail}`}
                  className="inline-flex min-h-[34px] max-w-[220px] items-center gap-1 truncate font-mono text-ink-secondary underline-offset-2 hover:text-accent hover:underline"
                >
                  <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{request.requesterEmail}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText("email", request.requesterEmail)
                  }
                  aria-label="Salin email pemohon"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-white hover:text-ink"
                >
                  {copiedField === "email" ? (
                    <Check className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </span>
            </section>

            {/* Bagian Utama: Aksi PR */}
            <section
              aria-label="Aksi triage dan pembaruan status PR"
              className="space-y-5"
            >
              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              ) : null}

              {/* Status */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium text-ink-secondary">
                  Status
                </legend>
                <div className="flex flex-wrap gap-2">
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
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 text-xs transition-colors duration-150 ${
                          selected
                            ? "border-ink bg-ink font-medium text-white"
                            : "border-line-subtle bg-white font-medium text-ink-secondary hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            selected ? "bg-[#D9F99D]" : meta.dotClass
                          }`}
                          aria-hidden="true"
                        />
                        <span>{STATUS_OPTION_LABEL[optionStatus]}</span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.status ? (
                  <p role="alert" className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.status}
                  </p>
                ) : null}

                {willTriggerEmail ? (
                  <div className="rounded-xl border border-[#84CC16]/35 bg-[#D9F99D]/25 px-3.5 py-2.5 text-xs leading-relaxed text-[#1A2E05]">
                    {status === "Perlu Revisi Brief" ? (
                      <>
                        Menyimpan status{" "}
                        <strong className="font-semibold">
                          Perlu Revisi Brief
                        </strong>{" "}
                        otomatis mengirim/mencatat email catatan revisi beserta{" "}
                        <strong className="font-semibold">
                          Magic Link revisi mandiri
                        </strong>{" "}
                        ke{" "}
                        <span className="font-mono">
                          {request.requesterEmail}
                        </span>
                        .
                      </>
                    ) : status === "Selesai" ? (
                      <>
                        Menyimpan status{" "}
                        <strong className="font-semibold">Selesai</strong>{" "}
                        otomatis mengirim/mencatat email penyelesaian beserta{" "}
                        <strong className="font-semibold">
                          tautan hasil Google Drive
                        </strong>{" "}
                        ke{" "}
                        <span className="font-mono">
                          {request.requesterEmail}
                        </span>
                        .
                      </>
                    ) : (
                      <>
                        Menyimpan status{" "}
                        <strong className="font-semibold">
                          Diterima (ACC)
                        </strong>{" "}
                        otomatis mengirim/mencatat email konfirmasi ACC ke{" "}
                        <span className="font-mono">
                          {request.requesterEmail}
                        </span>
                        .
                      </>
                    )}
                  </div>
                ) : null}
              </fieldset>

              {/* PIC Desainer (F8) */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-pic-designer"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  PIC Desainer
                </label>
                <select
                  id="drawer-pic-designer"
                  value={picDesigner}
                  onChange={(e) => setPicDesigner(e.target.value)}
                  disabled={isSubmitting}
                  className="min-h-[42px] w-full rounded-xl border border-line-subtle bg-white px-3 text-sm text-ink transition-colors duration-150 hover:border-line-strong focus:border-accent disabled:bg-surface-2"
                >
                  <option value="">Belum Ditugaskan</option>
                  {PR_DESIGNERS.map((designer) => (
                    <option key={designer} value={designer}>
                      {designer}
                    </option>
                  ))}
                </select>
                {selectedTeamMember ? (
                  <p className="text-xs text-ink-muted">
                    <span className="font-medium text-ink-secondary">
                      {selectedTeamMember.role}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{selectedTeamMember.specialization}</span>
                  </p>
                ) : null}
                {fieldErrors.picDesigner ? (
                  <p role="alert" className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.picDesigner}
                  </p>
                ) : null}
              </div>

              {/* Catatan / Alasan Revisi */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="drawer-pr-notes"
                    className="text-xs font-medium text-ink-secondary"
                  >
                    Catatan / Alasan Revisi
                  </label>
                  <span
                    className={`text-[11px] ${
                      isRevisionStatus
                        ? "font-medium text-[#991B1B]"
                        : "text-ink-muted"
                    }`}
                  >
                    {isRevisionStatus ? "Wajib diisi" : "Opsional"}
                  </span>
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
                      ? "Jelaskan bagian brief yang perlu dilengkapi..."
                      : "Catatan singkat untuk tim atau pemohon..."
                  }
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-accent disabled:bg-surface-2 ${
                    fieldErrors.prNotes
                      ? "border-[#EF4444]"
                      : "border-line-subtle hover:border-line-strong"
                  }`}
                />
                {fieldErrors.prNotes ? (
                  <p role="alert" className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.prNotes}
                  </p>
                ) : null}
              </div>

              {/* Link Hasil Google Drive */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="drawer-gdrive-result"
                    className="text-xs font-medium text-ink-secondary"
                  >
                    Link Hasil Google Drive
                    {isDoneStatus ? (
                      <span className="ml-1.5 font-medium text-[#166534]">
                        (Wajib)
                      </span>
                    ) : null}
                  </label>
                  <button
                    type="button"
                    onClick={handleFillDemoGdrive}
                    disabled={isSubmitting}
                    className="inline-flex min-h-[34px] items-center px-1 text-xs font-medium text-accent transition-colors hover:text-accent-hover hover:underline disabled:opacity-50"
                  >
                    Isi Contoh Link
                  </button>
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
                    className={`min-h-[42px] flex-1 rounded-xl border bg-white px-3.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted transition-colors duration-150 focus:border-accent disabled:bg-surface-2 ${
                      fieldErrors.gdriveResultUrl
                        ? "border-[#EF4444]"
                        : "border-line-subtle hover:border-line-strong"
                    }`}
                  />
                  {isValidGoogleDriveUrl(gdriveResultUrl) ? (
                    <a
                      href={gdriveResultUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Buka tautan hasil Google Drive di tab baru"
                      className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-line-subtle bg-white px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Buka</span>
                    </a>
                  ) : null}
                </div>

                {fieldErrors.gdriveResultUrl ? (
                  <p role="alert" className="text-xs font-medium text-[#991B1B]">
                    {fieldErrors.gdriveResultUrl}
                  </p>
                ) : null}
              </div>
            </section>

            {/* Progressive Disclosure: Detail Brief & Riwayat Waktu (Tertutup Default) */}
            <div className="divide-y divide-line-subtle overflow-hidden rounded-xl border border-line-subtle bg-surface-2/40">
              {/* Collapsible 1: Detail Brief (Copywriting, Dimensi, Aset) */}
              <section aria-label="Detail brief panjang" className="px-4">
                <button
                  type="button"
                  onClick={() => setShowBriefDetail((prev) => !prev)}
                  aria-expanded={showBriefDetail}
                  aria-controls="drawer-brief-detail"
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-ink"
                >
                  <span className="text-xs font-semibold text-ink">
                    Detail Brief
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                    <span>
                      {showBriefDetail ? "Sembunyikan" : "Copywriting & aset"}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-150 ${
                        showBriefDetail ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {showBriefDetail ? (
                  <div
                    id="drawer-brief-detail"
                    className="space-y-4 pb-4 pt-1 text-xs"
                  >
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-ink-muted">Dimensi &amp; Catatan</dt>
                        <dd className="mt-0.5 text-ink-secondary">
                          {request.dimensionsNote || "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">Kanal Pengajuan</dt>
                        <dd className="mt-0.5 text-ink-secondary">
                          {request.sourceChannel}
                        </dd>
                      </div>
                    </dl>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-ink-muted">Copywriting</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText("copy", request.copywriting)
                          }
                          className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                        >
                          {copiedField === "copy" ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="max-w-[65ch] whitespace-pre-wrap break-words rounded-lg border border-line-subtle bg-white p-3 text-sm leading-relaxed text-ink">
                        {request.copywriting || "—"}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-ink-muted">
                        Tautan Aset Pemohon
                      </span>
                      {request.assetDriveUrl ? (
                        <a
                          href={request.assetDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1.5 font-mono text-xs text-accent underline-offset-2 hover:underline"
                        >
                          <span className="truncate">
                            {request.assetDriveUrl}
                          </span>
                          <ExternalLink
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <p className="text-ink-muted">
                          Tidak ada tautan aset tambahan.
                        </p>
                      )}
                    </div>
                  </div>
                ) : null}
              </section>

              {/* Collapsible 2: Riwayat Waktu */}
              <section aria-label="Riwayat timestamp tiket" className="px-4">
                <button
                  type="button"
                  onClick={() => setShowTimeline((prev) => !prev)}
                  aria-expanded={showTimeline}
                  aria-controls="drawer-timeline-detail"
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-ink"
                >
                  <span className="text-xs font-semibold text-ink">
                    Riwayat Waktu
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
                    <span>
                      {showTimeline
                        ? "Sembunyikan"
                        : `Submit ${formatDateId(request.submittedAt)}`}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-150 ${
                        showTimeline ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {showTimeline ? (
                  <dl
                    id="drawer-timeline-detail"
                    className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4 pt-1 text-xs"
                  >
                    <div>
                      <dt className="text-ink-muted">Submit</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {formatDateTimeId(request.submittedAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">ACC</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {formatDateTimeId(request.acceptedAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Selesai</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {formatDateTimeId(request.completedAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Update Terakhir</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {formatDateTimeId(request.updatedAt)}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </section>
            </div>
          </div>

          {/* Sticky Footer */}
          <footer className="flex items-center justify-end gap-2.5 border-t border-line-subtle bg-white px-5 py-4 sm:px-6">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-line-subtle bg-white px-4 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:text-ink disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-60"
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
                <span>Simpan Perubahan</span>
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
