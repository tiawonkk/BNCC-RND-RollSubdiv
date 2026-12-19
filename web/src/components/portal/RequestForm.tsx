"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { DIVISIONS, MEDIA_FORMATS } from "@/lib/constants";
import { formatDateId, formatDateTimeId } from "@/lib/format";
import type {
  CreateRequestInput,
  MediaFormat,
  PublicDesignRequest,
} from "@/types/reqpr";

interface SubmitSuccessPayload {
  ticketId: string;
  data: PublicDesignRequest;
}

type FieldErrors = Partial<Record<keyof CreateRequestInput, string>>;

const FORMAT_GUIDANCE: Record<
  MediaFormat,
  { minLeadDays: number; slaLabel: string; dimensionPlaceholder: string }
> = {
  "Poster Acara (A3 / 4:5)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder:
      "Contoh: A3 cetak (300 DPI) + 1080x1350 px (4:5) untuk IG Feed",
  },
  "Feed Instagram (4:5 / 1:1)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder:
      "Contoh: 5 slide carousel 1080x1350 px (4:5) untuk Instagram Feed",
  },
  "Instagram Story (9:16)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder:
      "Contoh: 1080x1920 px (9:16), 2 frame countdown & link pendaftaran",
  },
  "Spanduk / Banner (Landscape)": {
    minLeadDays: 7,
    slaLabel: "Minimal H-7 hari kerja",
    dimensionPlaceholder:
      "Contoh: 300x100 cm, 150 DPI CMYK dengan bleed 2 cm untuk cetak",
  },
  "Pengumuman Resmi (PDF / 4:5)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder:
      "Contoh: PDF A4 (210x297 mm) + versi 1080x1350 px untuk grup internal",
  },
  "Paket Publikasi Lengkap": {
    minLeadDays: 10,
    slaLabel: "Minimal H-10 hari kerja",
    dimensionPlaceholder:
      "Contoh: IG Feed 4:5, IG Story 9:16, dan Poster A3 cetak + digital",
  },
};

const EXTERNAL_GFORM_URL = (process.env.NEXT_PUBLIC_GFORM_URL ?? "").trim();

function getLocalIsoDate(offsetDays = 0): string {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offsetDays
  );
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, "0");
  const day = String(target.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDaysUntilDate(isoDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round(
    (target.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function createEmptyFormState(): CreateRequestInput {
  return {
    division: "",
    requesterName: "",
    requesterContact: "",
    requesterEmail: "",
    title: "",
    mediaFormat: MEDIA_FORMATS[0],
    dimensionsNote: "",
    copywriting: "",
    assetDriveUrl: "",
    deadlineAt: "",
  };
}

function validateFormValues(values: CreateRequestInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.division.trim()) {
    errors.division = "Pilih divisi pengaju terlebih dahulu.";
  }

  if (values.requesterName.trim().length < 2) {
    errors.requesterName = "Nama pemohon wajib diisi minimal 2 karakter.";
  }

  const digitsOnly = values.requesterContact.replace(/\D/g, "");
  if (digitsOnly.length < 9 || digitsOnly.length > 15) {
    errors.requesterContact =
      "Masukkan nomor WhatsApp aktif yang valid (9–15 digit angka).";
  }

  const emailTrimmed = values.requesterEmail.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)) {
    errors.requesterEmail = "Masukkan alamat email aktif yang valid.";
  }

  if (values.title.trim().length < 5) {
    errors.title = "Judul permintaan wajib diisi minimal 5 karakter.";
  }

  if (!MEDIA_FORMATS.includes(values.mediaFormat)) {
    errors.mediaFormat = "Pilih format media yang tersedia.";
  }

  if (values.dimensionsNote.trim().length < 3) {
    errors.dimensionsNote =
      "Tuliskan spesifikasi ukuran/rasio media secara jelas.";
  }

  if (!values.deadlineAt.trim()) {
    errors.deadlineAt = "Tanggal deadline publikasi wajib diisi.";
  } else {
    const diffDays = getDaysUntilDate(values.deadlineAt);
    if (diffDays === null) {
      errors.deadlineAt = "Format tanggal deadline tidak valid.";
    } else if (diffDays < 0) {
      errors.deadlineAt =
        "Tanggal deadline tidak boleh berada di hari yang sudah lewat.";
    }
  }

  if (values.copywriting.trim().length < 15) {
    errors.copywriting =
      "Tulis copywriting final minimal 15 karakter (judul, waktu, lokasi/CTA).";
  }

  const assetUrl = (values.assetDriveUrl ?? "").trim();
  if (assetUrl) {
    let validHttps = false;
    try {
      const parsed = new URL(assetUrl);
      validHttps =
        parsed.protocol === "https:" &&
        parsed.hostname.length > 0 &&
        !/\s/.test(assetUrl);
    } catch {
      validHttps = false;
    }
    if (!validHttps) {
      errors.assetDriveUrl =
        "Tautan aset referensi harus berupa URL https:// yang valid (kosongkan jika tidak ada).";
    }
  }

  return errors;
}

export function RequestForm() {
  const [values, setValues] = useState<CreateRequestInput>(createEmptyFormState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formAlert, setFormAlert] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmitSuccessPayload | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [sampleFilledNotice, setSampleFilledNotice] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const todayIso = getLocalIsoDate(0);
  const activeGuidance = FORMAT_GUIDANCE[values.mediaFormat];
  const selectedLeadDays = values.deadlineAt
    ? getDaysUntilDate(values.deadlineAt)
    : null;
  const isTightSla =
    selectedLeadDays !== null &&
    selectedLeadDays >= 0 &&
    selectedLeadDays < activeGuidance.minLeadDays;

  function updateField<K extends keyof CreateRequestInput>(
    field: K,
    nextValue: CreateRequestInput[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formAlert) setFormAlert(null);
    if (sampleFilledNotice) setSampleFilledNotice(false);
  }

  function handleFillSample() {
    setValues({
      division: "Event & Activation",
      requesterName: "Rani Kusuma Dewi",
      requesterContact: "0812-7780-3412",
      requesterEmail: "rani.event@org.local",
      title: "Poster Seminar Produk Digital & Riset Mahasiswa 2026",
      mediaFormat: "Poster Acara (A3 / 4:5)",
      dimensionsNote:
        "A3 cetak (300 DPI CMYK) + versi 1080x1350 px (4:5) untuk IG Feed",
      copywriting:
        "Headline: Building Reliable Digital Products | Subjudul: Seminar Nasional RnD x Event | Hari/Tanggal: Sabtu, 28 Des 2026, 13.00–16.00 WIB | Lokasi: Auditorium Lt. 4 | Pembicara: Dimas Ardiansyah (Staff Product Engineer) | CTA: Daftar gratis di s.id/seminar-produk26",
      assetDriveUrl:
        "https://drive.google.com/drive/folders/1SampleAssetSeminarProduk2026",
      deadlineAt: getLocalIsoDate(8),
    });
    setErrors({});
    setFormAlert(null);
    setSampleFilledNotice(true);
  }

  function handleResetForm() {
    setValues(createEmptyFormState());
    setErrors({});
    setFormAlert(null);
    setSampleFilledNotice(false);
  }

  async function handleCopyTicket(ticketId: string) {
    try {
      await navigator.clipboard.writeText(ticketId);
      setCopiedTicket(true);
      window.setTimeout(() => setCopiedTicket(false), 2400);
    } catch {
      const tempInput = document.createElement("input");
      tempInput.value = ticketId;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      setCopiedTicket(true);
      window.setTimeout(() => setCopiedTicket(false), 2400);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormAlert(null);

    const payload: CreateRequestInput = {
      division: values.division.trim(),
      requesterName: values.requesterName.trim(),
      requesterContact: values.requesterContact.trim(),
      requesterEmail: values.requesterEmail.trim(),
      title: values.title.trim(),
      mediaFormat: values.mediaFormat,
      dimensionsNote: values.dimensionsNote.trim(),
      copywriting: values.copywriting.trim(),
      assetDriveUrl: (values.assetDriveUrl ?? "").trim(),
      deadlineAt: values.deadlineAt.trim(),
    };

    const clientErrors = validateFormValues(payload);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setFormAlert(
        "Periksa kembali kolom yang ditandai merah sebelum mengirim permintaan."
      );
      const firstErrorKey = Object.keys(clientErrors)[0];
      const firstElement = formRef.current?.querySelector<HTMLElement>(
        `#field-${firstErrorKey}`
      );
      firstElement?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => ({}))) as {
        data?: PublicDesignRequest;
        ticketId?: string;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok) {
        if (response.status === 400 && body.errors) {
          setErrors(body.errors as FieldErrors);
          setFormAlert(
            body.error ||
              "Sebagian data brief belum memenuhi format yang diminta. Silakan periksa pesan pada kolom terkait."
          );
          const firstErrorKey = Object.keys(body.errors)[0];
          const firstElement = formRef.current?.querySelector<HTMLElement>(
            `#field-${firstErrorKey}`
          );
          firstElement?.focus();
        } else {
          setFormAlert(
            body.error ||
              "Permintaan gagal disimpan ke server. Silakan coba beberapa saat lagi."
          );
        }
        return;
      }

      if (!body.data || !body.ticketId) {
        setFormAlert(
          "Respons server tidak memuat kode tiket. Muat ulang halaman Cek Status untuk memastikan data tercatat."
        );
        return;
      }

      setSubmitted({
        ticketId: body.ticketId,
        data: body.data,
      });
      setCopiedTicket(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormAlert(
        "Koneksi ke server terputus saat menyimpan brief. Data yang Anda ketik masih aman—silakan coba kirim ulang."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartAnother() {
    setSubmitted(null);
    setValues(createEmptyFormState());
    setErrors({});
    setFormAlert(null);
    setSampleFilledNotice(false);
    setCopiedTicket(false);
  }

  if (submitted) {
    const { ticketId, data } = submitted;
    return (
      <section
        aria-labelledby="confirmation-heading"
        className="rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-subtle pb-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#22C55E]/40 bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#166534]">
                Konfirmasi Pengajuan Resmi
              </p>
              <h2
                id="confirmation-heading"
                className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
              >
                Request Desain Berhasil Dicatat
              </h2>
              <p className="max-w-[58ch] text-sm leading-relaxed text-ink-secondary">
                Brief Anda sudah tersimpan ke XLSX Master dan langsung masuk ke
                antrean peninjauan Tim PR. Simpan kode tiket berikut untuk
                memantau progres.
              </p>
            </div>
          </div>

          <StatusBadge status={data.status} size="md" />
        </div>

        {/* Highlighted Ticket ID Box */}
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-line-strong bg-surface-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Kode Tiket Permintaan
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight tabular-nums text-ink sm:text-3xl">
              {ticketId}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopyTicket(ticketId)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-canvas active:scale-[0.99]"
          >
            {copiedTicket ? (
              <>
                <Check
                  className="h-4 w-4 text-[#15803D]"
                  aria-hidden="true"
                />
                <span className="text-[#166534]">Kode Tiket Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Salin Kode Tiket</span>
              </>
            )}
          </button>
        </div>

        {/* Submitted Data Summary */}
        <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl border border-line-subtle bg-canvas/70 p-4 sm:grid-cols-2 sm:p-5">
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Judul Permintaan
            </dt>
            <dd className="mt-1 break-words text-base font-semibold text-ink">
              {data.title}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Divisi Pengaju
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {data.division}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Nama PIC Pemohon
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {data.requesterName}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Format Media
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {data.mediaFormat}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Spesifikasi Ukuran
            </dt>
            <dd className="mt-1 break-words text-sm text-ink-secondary">
              {data.dimensionsNote}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Deadline Publikasi
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
              {formatDateId(data.deadlineAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Waktu Submit Tercatat
            </dt>
            <dd className="mt-1 font-mono text-sm tabular-nums text-ink-secondary">
              {formatDateTimeId(data.submittedAt)} WIB
            </dd>
          </div>
        </dl>

        {/* Next Step Note */}
        <div className="mt-5 rounded-xl border border-line-subtle bg-accent-soft/60 p-4 text-sm leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">Langkah berikutnya:</strong>{" "}
          Tim PR akan meninjau kelengkapan brief dalam target maksimal{" "}
          <span className="font-mono font-semibold tabular-nums text-ink">
            12 jam kerja
          </span>
          . Pantau perubahan status (ACC, catatan revisi, atau tautan Google
          Drive hasil final) melalui halaman Cek Status Publik.
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={`/status?q=${encodeURIComponent(ticketId)}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99]"
          >
            Cek Status Tiket Ini
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleStartAnother}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface-2 active:scale-[0.99]"
          >
            Ajukan Request Lain
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode Info Banner (GForm -> XLSX Master Simulation) */}
      <aside
        aria-label="Informasi mode formulir"
        className="rounded-2xl border border-line-subtle bg-surface-2 p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-surface-1 text-accent">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">
                  Mode Dummy Lokal (Simulasi GForm → XLSX Master)
                </span>
                <span className="inline-flex items-center rounded-full border border-line-strong bg-surface-1 px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-secondary">
                  REAL-TIME SYNC
                </span>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-secondary">
                Formulir ini langsung menulis baris baru ke workbook XLSX Master
                dummy sehingga tiket langsung terbaca di{" "}
                <Link
                  href="/status"
                  className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-hover"
                >
                  Cek Status Publik
                </Link>{" "}
                dan Dashboard Tim PR tanpa perlu login pemohon.
              </p>
            </div>
          </div>

          {EXTERNAL_GFORM_URL && (
            <a
              href={EXTERNAL_GFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-1 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-canvas active:scale-[0.99]"
            >
              Buka Google Form Asli
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </aside>

      {/* Main Form Container */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-line-subtle bg-surface-1 p-5 sm:p-8"
      >
        {/* Form Toolbar with Quick Fill for Evaluators */}
        <div className="flex flex-col gap-3 border-b border-line-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl">
              Lengkapi Detail Brief Desain
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              Kolom bertanda <span className="font-semibold text-[#B91C1C]">*</span>{" "}
              wajib diisi agar brief dapat langsung di-ACC tim PR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFillSample}
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface-2 px-3.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-accent hover:bg-accent-soft hover:text-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
              Isi Contoh Data Cepat
            </button>
            <button
              type="button"
              onClick={handleResetForm}
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-subtle bg-surface-1 px-3 text-xs font-medium text-ink-secondary transition-colors duration-150 hover:bg-surface-2 hover:text-ink active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Kosongkan
            </button>
          </div>
        </div>

        {/* Status Notices */}
        {sampleFilledNotice && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#3B82F6]/30 bg-accent-soft px-4 py-3 text-sm text-[#1E40AF]"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>
              Contoh data brief lengkap telah diisikan (deadline H+8). Anda
              dapat langsung menekan <strong>Kirim Request Desain</strong> atau
              mengubah detailnya terlebih dahulu.
            </span>
          </div>
        )}

        {formAlert && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#FEE2E2] px-4 py-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formAlert}</span>
          </div>
        )}

        {/* Section 01: Identitas Pemohon */}
        <fieldset className="mt-6 space-y-5 border-b border-line-subtle pb-7">
          <legend className="flex items-center gap-2.5 text-base font-bold tracking-[-0.01em] text-ink">
            <span className="inline-flex h-6 w-7 items-center justify-center rounded-md bg-surface-2 font-mono text-xs font-semibold tabular-nums text-ink-secondary">
              01
            </span>
            Identitas Pemohon &amp; Divisi
          </legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Division */}
            <div>
              <label
                htmlFor="field-division"
                className="block text-sm font-semibold text-ink"
              >
                Divisi Pengaju <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="field-division"
                name="division"
                required
                value={values.division}
                onChange={(e) => updateField("division", e.target.value)}
                aria-invalid={Boolean(errors.division)}
                aria-describedby={
                  errors.division ? "error-division" : "help-division"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.division
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              >
                <option value="">— Pilih Divisi —</option>
                {DIVISIONS.map((division) => (
                  <option key={division} value={division}>
                    {division}
                  </option>
                ))}
              </select>
              {errors.division ? (
                <p
                  id="error-division"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.division}
                </p>
              ) : (
                <p id="help-division" className="mt-1.5 text-xs text-ink-muted">
                  Digunakan untuk pengelompokan antrean dan rekap bulanan PR.
                </p>
              )}
            </div>

            {/* Requester Name */}
            <div>
              <label
                htmlFor="field-requesterName"
                className="block text-sm font-semibold text-ink"
              >
                Nama Lengkap PIC Pemohon{" "}
                <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-requesterName"
                name="requesterName"
                type="text"
                required
                autoComplete="name"
                placeholder="Contoh: Nadia Pramesti"
                value={values.requesterName}
                onChange={(e) => updateField("requesterName", e.target.value)}
                aria-invalid={Boolean(errors.requesterName)}
                aria-describedby={
                  errors.requesterName
                    ? "error-requesterName"
                    : "help-requesterName"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.requesterName
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              />
              {errors.requesterName ? (
                <p
                  id="error-requesterName"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.requesterName}
                </p>
              ) : (
                <p
                  id="help-requesterName"
                  className="mt-1.5 text-xs text-ink-muted"
                >
                  Nama penanggung jawab brief yang dapat dihubungi jika ada
                  revisi.
                </p>
              )}
            </div>

            {/* Requester Contact (WhatsApp) */}
            <div>
              <label
                htmlFor="field-requesterContact"
                className="block text-sm font-semibold text-ink"
              >
                Nomor WhatsApp Aktif <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-requesterContact"
                name="requesterContact"
                type="tel"
                required
                autoComplete="tel"
                placeholder="Contoh: 0812-3456-7890"
                value={values.requesterContact}
                onChange={(e) =>
                  updateField("requesterContact", e.target.value)
                }
                aria-invalid={Boolean(errors.requesterContact)}
                aria-describedby={
                  errors.requesterContact
                    ? "error-requesterContact"
                    : "help-requesterContact"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink placeholder:font-sans placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.requesterContact
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              />
              {errors.requesterContact ? (
                <p
                  id="error-requesterContact"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.requesterContact}
                </p>
              ) : (
                <p
                  id="help-requesterContact"
                  className="mt-1.5 text-xs text-ink-muted"
                >
                  Hanya tampil di Dashboard Tim PR — disembunyikan di halaman
                  Cek Status publik.
                </p>
              )}
            </div>

            {/* Requester Email */}
            <div>
              <label
                htmlFor="field-requesterEmail"
                className="block text-sm font-semibold text-ink"
              >
                Email Aktif Pemohon <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-requesterEmail"
                name="requesterEmail"
                type="email"
                required
                autoComplete="email"
                placeholder="Contoh: nama.divisi@org.local"
                value={values.requesterEmail}
                onChange={(e) => updateField("requesterEmail", e.target.value)}
                aria-invalid={Boolean(errors.requesterEmail)}
                aria-describedby={
                  errors.requesterEmail
                    ? "error-requesterEmail"
                    : "help-requesterEmail"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.requesterEmail
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              />
              {errors.requesterEmail ? (
                <p
                  id="error-requesterEmail"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.requesterEmail}
                </p>
              ) : (
                <p
                  id="help-requesterEmail"
                  className="mt-1.5 text-xs text-ink-muted"
                >
                  Tujuan notifikasi otomatis saat status ACC atau Selesai
                  (disensor di publik).
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {/* Section 02: Spesifikasi Desain & Jadwal */}
        <fieldset className="mt-7 space-y-5 border-b border-line-subtle pb-7">
          <legend className="flex items-center gap-2.5 text-base font-bold tracking-[-0.01em] text-ink">
            <span className="inline-flex h-6 w-7 items-center justify-center rounded-md bg-surface-2 font-mono text-xs font-semibold tabular-nums text-ink-secondary">
              02
            </span>
            Spesifikasi Desain &amp; Jadwal Publikasi
          </legend>

          {/* Title */}
          <div>
            <label
              htmlFor="field-title"
              className="block text-sm font-semibold text-ink"
            >
              Judul Permintaan Desain <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="field-title"
              name="title"
              type="text"
              required
              placeholder="Contoh: Poster Workshop UI/UX Design Systems 2026"
              value={values.title}
              onChange={(e) => updateField("title", e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "error-title" : "help-title"}
              className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                errors.title
                  ? "border-[#DC2626] bg-[#FEF2F2]/40"
                  : "border-line-strong hover:border-ink-muted"
              }`}
            />
            {errors.title ? (
              <p
                id="error-title"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {errors.title}
              </p>
            ) : (
              <p id="help-title" className="mt-1.5 text-xs text-ink-muted">
                Tulis nama acara atau kampanye secara spesifik agar mudah dicari
                di halaman Cek Status.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Media Format */}
            <div>
              <label
                htmlFor="field-mediaFormat"
                className="block text-sm font-semibold text-ink"
              >
                Format Media <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="field-mediaFormat"
                name="mediaFormat"
                required
                value={values.mediaFormat}
                onChange={(e) =>
                  updateField("mediaFormat", e.target.value as MediaFormat)
                }
                aria-invalid={Boolean(errors.mediaFormat)}
                aria-describedby={
                  errors.mediaFormat ? "error-mediaFormat" : "help-mediaFormat"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.mediaFormat
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              >
                {MEDIA_FORMATS.map((format) => (
                  <option key={format} value={format}>
                    {format}
                  </option>
                ))}
              </select>
              {errors.mediaFormat ? (
                <p
                  id="error-mediaFormat"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.mediaFormat}
                </p>
              ) : (
                <p
                  id="help-mediaFormat"
                  className="mt-1.5 text-xs text-ink-muted"
                >
                  Rekomendasi SLA format ini:{" "}
                  <strong className="font-semibold tabular-nums text-ink-secondary">
                    {activeGuidance.slaLabel}
                  </strong>
                  .
                </p>
              )}
            </div>

            {/* Deadline */}
            <div>
              <label
                htmlFor="field-deadlineAt"
                className="block text-sm font-semibold text-ink"
              >
                Deadline Publikasi / Cetak{" "}
                <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-deadlineAt"
                name="deadlineAt"
                type="date"
                required
                min={todayIso}
                value={values.deadlineAt}
                onChange={(e) => updateField("deadlineAt", e.target.value)}
                aria-invalid={Boolean(errors.deadlineAt)}
                aria-describedby={
                  errors.deadlineAt ? "error-deadlineAt" : "help-deadlineAt"
                }
                className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink transition-colors duration-150 focus:border-accent focus:outline-none ${
                  errors.deadlineAt
                    ? "border-[#DC2626] bg-[#FEF2F2]/40"
                    : "border-line-strong hover:border-ink-muted"
                }`}
              />
              {errors.deadlineAt ? (
                <p
                  id="error-deadlineAt"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.deadlineAt}
                </p>
              ) : isTightSla ? (
                <p
                  id="help-deadlineAt"
                  className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#92400E]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    Tenggat H-{selectedLeadDays} lebih singkat dari standar{" "}
                    {activeGuidance.slaLabel.toLowerCase()}. Tetap dapat
                    diajukan, namun penjadwalan bergantung pada kapasitas tim PR.
                  </span>
                </p>
              ) : (
                <p
                  id="help-deadlineAt"
                  className="mt-1.5 text-xs text-ink-muted"
                >
                  Tanggal desain harus sudah selesai dan siap dipublikasikan.
                </p>
              )}
            </div>
          </div>

          {/* Dimensions Note */}
          <div>
            <label
              htmlFor="field-dimensionsNote"
              className="block text-sm font-semibold text-ink"
            >
              Catatan Ukuran, Rasio, &amp; Output{" "}
              <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="field-dimensionsNote"
              name="dimensionsNote"
              type="text"
              required
              placeholder={activeGuidance.dimensionPlaceholder}
              value={values.dimensionsNote}
              onChange={(e) => updateField("dimensionsNote", e.target.value)}
              aria-invalid={Boolean(errors.dimensionsNote)}
              aria-describedby={
                errors.dimensionsNote
                  ? "error-dimensionsNote"
                  : "help-dimensionsNote"
              }
              className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                errors.dimensionsNote
                  ? "border-[#DC2626] bg-[#FEF2F2]/40"
                  : "border-line-strong hover:border-ink-muted"
              }`}
            />
            {errors.dimensionsNote ? (
              <p
                id="error-dimensionsNote"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {errors.dimensionsNote}
              </p>
            ) : (
              <p
                id="help-dimensionsNote"
                className="mt-1.5 text-xs text-ink-muted"
              >
                Sebutkan piksel/cm, jumlah slide (jika carousel), serta format
                file (PNG/PDF cetak). Lihat{" "}
                <Link
                  href="/panduan#spesifikasi-ukuran"
                  className="font-medium text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-hover"
                >
                  tabel ukuran standar
                </Link>
                .
              </p>
            )}
          </div>
        </fieldset>

        {/* Section 03: Copywriting & Aset Pendukung */}
        <fieldset className="mt-7 space-y-5">
          <legend className="flex items-center gap-2.5 text-base font-bold tracking-[-0.01em] text-ink">
            <span className="inline-flex h-6 w-7 items-center justify-center rounded-md bg-surface-2 font-mono text-xs font-semibold tabular-nums text-ink-secondary">
              03
            </span>
            Copywriting Final &amp; Aset Pendukung
          </legend>

          {/* Copywriting */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="field-copywriting"
                className="block text-sm font-semibold text-ink"
              >
                Teks Copywriting Final <span className="text-[#B91C1C]">*</span>
              </label>
              <span className="font-mono text-xs tabular-nums text-ink-muted">
                {values.copywriting.trim().length} karakter
              </span>
            </div>
            <textarea
              id="field-copywriting"
              name="copywriting"
              rows={5}
              required
              placeholder="Tuliskan seluruh teks final yang wajib masuk ke desain: Headline, Subjudul, Hari/Tanggal & Jam (WIB), Lokasi/Link, Pembicara, dan Call-to-Action (link pendaftaran / narahubung)."
              value={values.copywriting}
              onChange={(e) => updateField("copywriting", e.target.value)}
              aria-invalid={Boolean(errors.copywriting)}
              aria-describedby={
                errors.copywriting ? "error-copywriting" : "help-copywriting"
              }
              className={`mt-1.5 block w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none ${
                errors.copywriting
                  ? "border-[#DC2626] bg-[#FEF2F2]/40"
                  : "border-line-strong hover:border-ink-muted"
              }`}
            />
            {errors.copywriting ? (
              <p
                id="error-copywriting"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {errors.copywriting}
              </p>
            ) : (
              <p
                id="help-copywriting"
                className="mt-1.5 text-xs text-ink-muted"
              >
                Gunakan teks yang sudah final (bukan placeholder "menyusul")
                agar tidak tertahan di status Perlu Revisi Brief.
              </p>
            )}
          </div>

          {/* Asset Drive URL (Optional) */}
          <div>
            <label
              htmlFor="field-assetDriveUrl"
              className="block text-sm font-semibold text-ink"
            >
              Link Google Drive Aset / Logo / Foto{" "}
              <span className="font-normal text-ink-muted">(Opsional)</span>
            </label>
            <input
              id="field-assetDriveUrl"
              name="assetDriveUrl"
              type="url"
              placeholder="https://drive.google.com/drive/folders/..."
              value={values.assetDriveUrl ?? ""}
              onChange={(e) => updateField("assetDriveUrl", e.target.value)}
              aria-invalid={Boolean(errors.assetDriveUrl)}
              aria-describedby={
                errors.assetDriveUrl
                  ? "error-assetDriveUrl"
                  : "help-assetDriveUrl"
              }
              className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-1 px-3.5 py-2.5 font-mono text-xs text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none sm:text-sm ${
                errors.assetDriveUrl
                  ? "border-[#DC2626] bg-[#FEF2F2]/40"
                  : "border-line-strong hover:border-ink-muted"
              }`}
            />
            {errors.assetDriveUrl ? (
              <p
                id="error-assetDriveUrl"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {errors.assetDriveUrl}
              </p>
            ) : (
              <p
                id="help-assetDriveUrl"
                className="mt-1.5 text-xs text-ink-muted"
              >
                Sertakan folder berisi logo partner, foto narasumber, atau
                referensi visual. Pastikan izin akses terbuka{" "}
                <em>(Anyone with the link can view)</em>.
              </p>
            )}
          </div>
        </fieldset>

        {/* Privacy Assurance + Submit Bar */}
        <div className="mt-8 flex flex-col gap-4 border-t border-line-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="max-w-[44ch]">
              Kontak WhatsApp dan email Anda terlindungi — hanya dapat diakses
              oleh Tim PR dan tidak ditampilkan pada antrean publik.
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Menyimpan ke XLSX Master...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                Kirim Request Desain
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
