"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Trash2,
} from "lucide-react";
import { CardSkeleton, StatusBadge } from "@/components/shared";
import { DIVISIONS, MEDIA_FORMATS } from "@/lib/constants";
import { formatDateId, formatDateTimeId } from "@/lib/format";
import type {
  DesignRequest,
  MediaFormat,
  RequesterUpdateInput,
} from "@/types/reqpr";

type ManagedTicket = Omit<DesignRequest, "editToken">;

interface MagicLinkResponse {
  ok?: boolean;
  deliveryMode?: string;
  previewManageUrl?: string;
  error?: string;
}

interface ManageGetResponse {
  data?: ManagedTicket;
  error?: string;
}

interface ManagePatchResponse {
  data?: ManagedTicket;
  resubmittedFromRevision?: boolean;
  error?: string;
  errors?: Record<string, string>;
}

const INPUT_BASE =
  "mt-1.5 block min-h-[44px] w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors duration-150 hover:border-ink-muted focus:border-ink focus:outline-none";

function isValidExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

export function ManageTicketClient() {
  const searchParams = useSearchParams();
  const idParam = (searchParams.get("id") ?? "").trim();
  const tokenParam = (searchParams.get("token") ?? "").trim();

  // Mode 1: Request Magic Link state
  const [lookupTicketId, setLookupTicketId] = useState(idParam);
  const [lookupEmail, setLookupEmail] = useState("");
  const [isSendingLink, setIsSendingLink] = useState(false);
  const [magicLinkError, setMagicLinkError] = useState<string | null>(null);
  const [magicLinkResult, setMagicLinkResult] = useState<{
    deliveryMode: string;
    previewManageUrl?: string;
    ticketId: string;
    email: string;
  } | null>(null);

  // Mode 2: Manage Ticket state
  const [ticket, setTicket] = useState<ManagedTicket | null>(null);
  const [isLoadingTicket, setIsLoadingTicket] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Edit form state
  const [editValues, setEditValues] = useState<RequesterUpdateInput>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // 2-step delete confirmation state
  const [confirmDeleteStep, setConfirmDeleteStep] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletedTicketId, setDeletedTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (idParam) {
      setLookupTicketId(idParam);
    }
  }, [idParam]);

  const hydrateEditForm = useCallback((item: ManagedTicket) => {
    setEditValues({
      division: item.division,
      requesterName: item.requesterName,
      requesterContact: item.requesterContact,
      title: item.title,
      mediaFormat: item.mediaFormat,
      dimensionsNote: item.dimensionsNote,
      copywriting: item.copywriting,
      assetDriveUrl: item.assetDriveUrl,
      deadlineAt: item.deadlineAt,
    });
  }, []);

  const loadManagedTicket = useCallback(
    async (id: string, token: string, signal?: AbortSignal) => {
      setIsLoadingTicket(true);
      setLoadError(null);
      setSaveSuccess(null);
      setSaveError(null);
      setDeleteError(null);
      setConfirmDeleteStep(false);

      try {
        const response = await fetch(
          `/api/requests/${encodeURIComponent(id)}/manage?token=${encodeURIComponent(token)}`,
          {
            method: "GET",
            cache: "no-store",
            signal,
          }
        );

        const body = (await response.json().catch(() => ({}))) as ManageGetResponse;

        if (!response.ok || !body.data) {
          throw new Error(
            body.error ||
              (response.status === 403
                ? "Tautan atau token akses tidak valid. Minta tautan baru menggunakan email pemohon."
                : response.status === 404
                  ? "Tiket tidak ditemukan atau sudah dibatalkan."
                  : `Gagal memuat tiket (HTTP ${response.status}).`)
          );
        }

        setTicket(body.data);
        hydrateEditForm(body.data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setTicket(null);
        setLoadError(
          error instanceof Error
            ? error.message
            : "Gagal memuat detail tiket untuk dikelola."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoadingTicket(false);
        }
      }
    },
    [hydrateEditForm]
  );

  useEffect(() => {
    if (!idParam || !tokenParam) {
      setTicket(null);
      setLoadError(null);
      setIsLoadingTicket(false);
      return;
    }

    const controller = new AbortController();
    void loadManagedTicket(idParam, tokenParam, controller.signal);
    return () => controller.abort();
  }, [idParam, tokenParam, loadManagedTicket]);

  async function handleRequestMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMagicLinkError(null);
    setMagicLinkResult(null);

    const cleanId = lookupTicketId.trim().toUpperCase();
    const cleanEmail = lookupEmail.trim();

    if (!cleanId) {
      setMagicLinkError("Masukkan Kode Tiket terlebih dahulu.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setMagicLinkError("Masukkan alamat email pemohon yang valid.");
      return;
    }

    setIsSendingLink(true);
    try {
      const response = await fetch(
        `/api/requests/${encodeURIComponent(cleanId)}/magic-link`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail }),
        }
      );

      const body = (await response.json().catch(() => ({}))) as MagicLinkResponse;

      if (!response.ok || !body.ok) {
        setMagicLinkError(
          body.error ||
            (response.status === 403
              ? "Email tidak cocok dengan data pemohon pada tiket tersebut."
              : response.status === 404
                ? "Kode tiket tidak ditemukan."
                : "Gagal mengirim tautan kelola.")
        );
        return;
      }

      setMagicLinkResult({
        deliveryMode: body.deliveryMode || "DUMMY_LOG",
        previewManageUrl: body.previewManageUrl,
        ticketId: cleanId,
        email: cleanEmail,
      });
    } catch {
      setMagicLinkError("Koneksi terputus. Silakan coba beberapa saat lagi.");
    } finally {
      setIsSendingLink(false);
    }
  }

  async function handleSaveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket || !tokenParam) return;

    setSaveError(null);
    setSaveSuccess(null);
    setIsSaving(true);

    try {
      const response = await fetch(
        `/api/requests/${encodeURIComponent(ticket.ticketId)}/manage`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: tokenParam,
            division: editValues.division?.trim(),
            requesterName: editValues.requesterName?.trim(),
            requesterContact: editValues.requesterContact?.trim(),
            title: editValues.title?.trim(),
            mediaFormat: editValues.mediaFormat,
            dimensionsNote: editValues.dimensionsNote?.trim(),
            copywriting: editValues.copywriting?.trim(),
            assetDriveUrl: (editValues.assetDriveUrl ?? "").trim(),
            deadlineAt: editValues.deadlineAt?.trim(),
          }),
        }
      );

      const body = (await response.json().catch(() => ({}))) as ManagePatchResponse;

      if (!response.ok || !body.data) {
        const firstFieldErr = body.errors
          ? Object.values(body.errors)[0]
          : undefined;
        setSaveError(
          firstFieldErr ||
            body.error ||
            "Gagal menyimpan perubahan brief. Periksa kembali isian Anda."
        );
        return;
      }

      setTicket(body.data);
      hydrateEditForm(body.data);
      setSaveSuccess(
        body.resubmittedFromRevision
          ? "Revisi brief berhasil dikirim ulang. Status tiket kini kembali ke Menunggu ACC."
          : "Perubahan brief berhasil disimpan."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSaveError("Koneksi terputus saat menyimpan perubahan.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTicket() {
    if (!ticket || !tokenParam) return;

    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(
        `/api/requests/${encodeURIComponent(ticket.ticketId)}/manage?token=${encodeURIComponent(tokenParam)}`,
        {
          method: "DELETE",
        }
      );

      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      };

      if (!response.ok || !body.ok) {
        setDeleteError(
          body.error ||
            "Tiket tidak dapat dibatalkan karena statusnya sudah dikunci atau token tidak valid."
        );
        return;
      }

      setDeletedTicketId(body.ticketId || ticket.ticketId);
      setTicket(null);
    } catch {
      setDeleteError("Koneksi terputus saat menghapus permintaan.");
    } finally {
      setIsDeleting(false);
    }
  }

  /* Deleted confirmation state */
  if (deletedTicketId) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-ink-secondary">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          <span>Request Dibatalkan</span>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-ink">
          Tiket <span className="font-mono">{deletedTicketId}</span> telah dihapus
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Permintaan desain dibatalkan atas verifikasi tautan pribadi Anda dan
          sudah dihapus dari antrean Tim PR.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/request"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <span>Buat Request Baru</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/status"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line-strong bg-white px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
          >
            Lihat Antrean Publik
          </Link>
        </div>
      </section>
    );
  }

  /* MODE 1: No token yet — request magic link via Ticket ID + Email */
  if (!idParam || !tokenParam) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F99D] px-3 py-1 text-xs font-semibold text-[#1A2E05]">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          Akses Pribadi Tanpa Login
        </span>

        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-ink">
          Kelola atau Revisi Request Tanpa Login
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Masukkan Kode Tiket dan Email Pemohon untuk menerima tautan akses
          pribadi agar hanya Anda yang dapat mengedit atau membatalkan request.
        </p>

        <form onSubmit={handleRequestMagicLink} noValidate className="mt-6 space-y-4">
          {magicLinkError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{magicLinkError}</span>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="manage-ticket-id"
              className="block text-sm font-medium text-ink"
            >
              Kode Tiket <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="manage-ticket-id"
              type="text"
              required
              placeholder="REQ-2026-0001"
              value={lookupTicketId}
              onChange={(e) => setLookupTicketId(e.target.value)}
              className={`${INPUT_BASE} font-mono uppercase tabular-nums placeholder:normal-case placeholder:font-sans`}
            />
          </div>

          <div>
            <label
              htmlFor="manage-email"
              className="block text-sm font-medium text-ink"
            >
              Email Pemohon <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="manage-email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama.divisi@org.local"
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              className={INPUT_BASE}
            />
          </div>

          <button
            type="submit"
            disabled={isSendingLink}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSendingLink ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Tautan Kelola ke Email</span>
              </>
            )}
          </button>
        </form>

        {/* Magic link success result */}
        {magicLinkResult ? (
          <div className="mt-6 rounded-2xl border border-[#BEF264] bg-[#F7FEE7] p-5 text-[#1A2E05]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3F6212]"
                aria-hidden="true"
              />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="text-sm font-semibold">
                  {magicLinkResult.previewManageUrl
                    ? "Tautan kelola siap digunakan (Mode Simulasi Email)"
                    : "Tautan kelola telah dikirim ke inbox email Anda."}
                </p>
                <p className="text-[#365314]">
                  Terverifikasi untuk tiket{" "}
                  <span className="font-mono font-semibold">
                    {magicLinkResult.ticketId}
                  </span>{" "}
                  ({magicLinkResult.email}).
                </p>
              </div>
            </div>

            {magicLinkResult.previewManageUrl ? (
              <div className="mt-4">
                <Link
                  href={magicLinkResult.previewManageUrl}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#1A2E05] px-5 text-xs font-semibold text-[#D9F99D] transition-colors hover:bg-[#274408]"
                >
                  <span>Buka Tautan Kelola (Simulasi Email)</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 border-t border-line-subtle pt-4 text-xs text-ink-muted">
          Belum tahu kode tiket?{" "}
          <Link
            href="/status"
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            Cari di halaman Cek Status
          </Link>
          .
        </div>
      </section>
    );
  }

  /* MODE 2: Loading token verification */
  if (isLoadingTicket) {
    return (
      <div className="mx-auto max-w-3xl">
        <CardSkeleton rows={3} />
      </div>
    );
  }

  /* MODE 2: Invalid / expired token or not found */
  if (loadError || !ticket) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-8">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-lg font-semibold text-ink">
              Tautan Kelola Tidak Valid
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              {loadError || "Tiket tidak dapat dibuka dengan tautan ini."}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={
              idParam
                ? `/request/kelola?id=${encodeURIComponent(idParam)}`
                : "/request/kelola"
            }
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Minta Tautan Baru</span>
          </Link>
          <Link
            href="/status"
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-line-strong bg-white px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
          >
            Kembali ke Status
          </Link>
        </div>
      </section>
    );
  }

  const isEditable =
    ticket.status === "Menunggu ACC" ||
    ticket.status === "Perlu Revisi Brief";
  const isRevision = ticket.status === "Perlu Revisi Brief";
  const canDownload =
    ticket.status === "Selesai" && isValidExternalUrl(ticket.gdriveResultUrl);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Back link */}
      <div>
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Status Permintaan</span>
        </Link>
      </div>

      {/* Ticket Header Card */}
      <section className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="font-mono font-semibold tabular-nums text-ink">
                {ticket.ticketId}
              </span>
              <span aria-hidden="true">·</span>
              <span>Deadline {formatDateId(ticket.deadlineAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{ticket.requesterEmail}</span>
            </div>
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
              {ticket.title}
            </h1>
          </div>
          <StatusBadge status={ticket.status} size="md" />
        </div>

        {/* Revision Highlight Banner */}
        {isRevision ? (
          <div
            role="note"
            className="mt-5 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] p-4 text-[#991B1B]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-semibold">Catatan Revisi dari Tim PR</p>
                <p className="break-words text-sm text-[#7F1D1D]">
                  {ticket.prNotes ||
                    "Brief memerlukan kelengkapan tambahan sebelum dapat di-ACC oleh Tim PR."}
                </p>
                <p className="pt-1 text-[11px] font-medium text-[#991B1B]">
                  Simpan revisi di bawah untuk mengirim ulang ke antrean
                  Menunggu ACC.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Save success feedback */}
        {saveSuccess ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#BEF264] bg-[#F7FEE7] px-4 py-3 text-xs font-medium text-[#1A2E05]"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#3F6212]"
              aria-hidden="true"
            />
            <span>{saveSuccess}</span>
          </div>
        ) : null}
      </section>

      {/* EDITABLE MODE: Menunggu ACC or Perlu Revisi Brief */}
      {isEditable ? (
        <section className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-7">
          <h2 className="text-base font-semibold text-ink">
            {isRevision ? "Perbaiki & Kirim Ulang Brief" : "Edit Detail Brief"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Perubahan hanya dapat dilakukan selama tiket belum di-ACC atau
            diproses oleh Tim PR.
          </p>

          <form onSubmit={handleSaveChanges} className="mt-6 space-y-5">
            {saveError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{saveError}</span>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="edit-title"
                className="block text-sm font-medium text-ink"
              >
                Judul Permintaan
              </label>
              <input
                id="edit-title"
                type="text"
                required
                value={editValues.title ?? ""}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, title: e.target.value }))
                }
                className={INPUT_BASE}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-division"
                  className="block text-sm font-medium text-ink"
                >
                  Divisi
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="edit-division"
                    required
                    value={editValues.division ?? ""}
                    onChange={(e) =>
                      setEditValues((p) => ({ ...p, division: e.target.value }))
                    }
                    className="block h-11 w-full appearance-none truncate rounded-xl border border-line-strong bg-white pl-3.5 pr-9 text-sm text-ink transition-colors hover:border-ink-muted focus:border-ink focus:outline-none"
                  >
                    {DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-mediaFormat"
                  className="block text-sm font-medium text-ink"
                >
                  Format Media
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="edit-mediaFormat"
                    required
                    value={editValues.mediaFormat ?? MEDIA_FORMATS[0]}
                    onChange={(e) =>
                      setEditValues((p) => ({
                        ...p,
                        mediaFormat: e.target.value as MediaFormat,
                      }))
                    }
                    className="block h-11 w-full appearance-none truncate rounded-xl border border-line-strong bg-white pl-3.5 pr-9 text-sm text-ink transition-colors hover:border-ink-muted focus:border-ink focus:outline-none"
                  >
                    {MEDIA_FORMATS.map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {fmt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-dimensionsNote"
                  className="block text-sm font-medium text-ink"
                >
                  Catatan Ukuran &amp; Rasio
                </label>
                <input
                  id="edit-dimensionsNote"
                  type="text"
                  required
                  value={editValues.dimensionsNote ?? ""}
                  onChange={(e) =>
                    setEditValues((p) => ({
                      ...p,
                      dimensionsNote: e.target.value,
                    }))
                  }
                  className={INPUT_BASE}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-deadlineAt"
                  className="block text-sm font-medium text-ink"
                >
                  Deadline Publikasi
                </label>
                <input
                  id="edit-deadlineAt"
                  type="date"
                  required
                  value={editValues.deadlineAt ?? ""}
                  onChange={(e) =>
                    setEditValues((p) => ({ ...p, deadlineAt: e.target.value }))
                  }
                  className={`${INPUT_BASE} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-copywriting"
                className="block text-sm font-medium text-ink"
              >
                Copywriting Final
              </label>
              <textarea
                id="edit-copywriting"
                rows={5}
                required
                value={editValues.copywriting ?? ""}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, copywriting: e.target.value }))
                }
                className="mt-1.5 block w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink transition-colors hover:border-ink-muted focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-assetDriveUrl"
                className="block text-sm font-medium text-ink"
              >
                Link Google Drive Aset
              </label>
              <input
                id="edit-assetDriveUrl"
                type="url"
                placeholder="https://drive.google.com/drive/folders/..."
                value={editValues.assetDriveUrl ?? ""}
                onChange={(e) =>
                  setEditValues((p) => ({
                    ...p,
                    assetDriveUrl: e.target.value,
                  }))
                }
                className={`${INPUT_BASE} font-mono text-xs sm:text-sm`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-line-subtle pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-requesterName"
                  className="block text-sm font-medium text-ink"
                >
                  Nama PIC Pemohon
                </label>
                <input
                  id="edit-requesterName"
                  type="text"
                  required
                  value={editValues.requesterName ?? ""}
                  onChange={(e) =>
                    setEditValues((p) => ({
                      ...p,
                      requesterName: e.target.value,
                    }))
                  }
                  className={INPUT_BASE}
                />
              </div>

              <div>
                <label
                  htmlFor="edit-requesterContact"
                  className="block text-sm font-medium text-ink"
                >
                  WhatsApp Aktif
                </label>
                <input
                  id="edit-requesterContact"
                  type="tel"
                  required
                  value={editValues.requesterContact ?? ""}
                  onChange={(e) =>
                    setEditValues((p) => ({
                      ...p,
                      requesterContact: e.target.value,
                    }))
                  }
                  className={`${INPUT_BASE} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>
                    {isRevision
                      ? "Simpan Perubahan / Kirim Ulang Revisi"
                      : "Simpan Perubahan"}
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Controlled 2-Step Delete Section */}
          <div className="mt-8 border-t border-line-subtle pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#991B1B]">
                  Batalkan &amp; Hapus Request
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Tindakan ini permanen dan hanya dapat dilakukan oleh pemilik
                  tautan akses.
                </p>
              </div>

              {!confirmDeleteStep ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteStep(true)}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#EF4444]/40 bg-white px-4 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Batalkan &amp; Hapus Request</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDeleteStep(false)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-line-strong bg-white px-4 text-xs font-medium text-ink hover:border-ink"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleDeleteTicket}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#B91C1C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Menghapus...</span>
                      </>
                    ) : (
                      <span>Ya, Hapus Request Ini</span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {deleteError ? (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-[#991B1B]"
              >
                {deleteError}
              </p>
            ) : null}
          </div>
        </section>
      ) : (
        /* READ-ONLY LOCKED MODE: Diterima (ACC) / Diproses / Selesai */
        <section className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-7">
          <div className="flex items-start gap-2.5 rounded-xl border border-line-subtle bg-surface-2 px-4 py-3.5 text-xs text-ink-secondary">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Brief sudah dikunci karena berstatus{" "}
              <strong className="font-semibold text-ink">{ticket.status}</strong>{" "}
              dan sedang atau telah diproses oleh Tim PR. Hubungi koordinator PR
              bila ada perubahan mendesak.
            </p>
          </div>

          {canDownload ? (
            <div className="mt-5">
              <a
                href={ticket.gdriveResultUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <span>Buka File Hasil Google Drive</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          ) : null}

          <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line-subtle pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-muted">Divisi</dt>
              <dd className="mt-0.5 font-medium text-ink">{ticket.division}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Format Media</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {ticket.mediaFormat}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Ukuran &amp; Rasio</dt>
              <dd className="mt-0.5 text-ink-secondary">
                {ticket.dimensionsNote || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">PIC Desainer PR</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {ticket.picDesigner || "Belum ditugaskan"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Pemohon &amp; WhatsApp</dt>
              <dd className="mt-0.5 text-ink">
                {ticket.requesterName} ·{" "}
                <span className="font-mono text-xs">
                  {ticket.requesterContact}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Terakhir Diperbarui</dt>
              <dd className="mt-0.5 font-mono text-xs tabular-nums text-ink-secondary">
                {formatDateTimeId(ticket.updatedAt)} WIB
              </dd>
            </div>
          </dl>

          {ticket.prNotes ? (
            <div className="mt-5 rounded-xl border border-line-subtle bg-surface-2/60 p-4 text-xs">
              <p className="font-semibold text-ink">Catatan Tim PR</p>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-ink-secondary">
                {ticket.prNotes}
              </p>
            </div>
          ) : null}

          <div className="mt-5 space-y-1.5 border-t border-line-subtle pt-5">
            <p className="text-xs text-ink-muted">Copywriting</p>
            <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink-secondary">
              {ticket.copywriting}
            </p>
          </div>

          {ticket.assetDriveUrl ? (
            <div className="mt-4 space-y-1">
              <p className="text-xs text-ink-muted">Link Aset Drive</p>
              <a
                href={ticket.assetDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all font-mono text-xs text-accent hover:underline"
              >
                <span>{ticket.assetDriveUrl}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
