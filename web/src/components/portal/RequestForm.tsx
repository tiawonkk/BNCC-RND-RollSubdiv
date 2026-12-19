"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FolderOpen,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { DIVISIONS, MEDIA_FORMATS, SLA_RULES } from "@/lib/constants";
import { formatDateId, formatDateTimeId, toRelativeManageHref } from "@/lib/format";
import type {
  CreateRequestInput,
  MediaFormat,
  PublicDesignRequest,
} from "@/types/reqpr";

interface SubmitSuccessPayload {
  ticketId: string;
  data: PublicDesignRequest;
  manageUrl: string;
  emailDeliveryMode: string;
  requesterEmail: string;
}

type FieldErrors = Partial<Record<keyof CreateRequestInput, string>>;

const FORMAT_GUIDANCE: Record<
  MediaFormat,
  { minLeadDays: number; slaLabel: string; dimensionPlaceholder: string }
> = {
  "Poster Acara (A3 / 4:5)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder: "A3 cetak (300 DPI) + 1080×1350 px (4:5)",
  },
  "Feed Instagram (4:5 / 1:1)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder: "5 slide carousel 1080×1350 px (4:5)",
  },
  "Instagram Story (9:16)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder: "1080×1920 px (9:16), 2 frame",
  },
  "Spanduk / Banner (Landscape)": {
    minLeadDays: 7,
    slaLabel: "Minimal H-7 hari kerja",
    dimensionPlaceholder: "300×100 cm, 150 DPI CMYK, bleed 2 cm",
  },
  "Pengumuman Resmi (PDF / 4:5)": {
    minLeadDays: 5,
    slaLabel: "Minimal H-5 hari kerja",
    dimensionPlaceholder: "PDF A4 (210×297 mm) + 1080×1350 px",
  },
  "Paket Publikasi Lengkap": {
    minLeadDays: 10,
    slaLabel: "Minimal H-10 hari kerja",
    dimensionPlaceholder: "IG Feed 4:5, Story 9:16, dan Poster A3",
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
    errors.dimensionsNote = "Tuliskan spesifikasi ukuran/rasio media.";
  }

  if (!values.deadlineAt.trim()) {
    errors.deadlineAt = "Tanggal deadline publikasi wajib diisi.";
  } else {
    const diffDays = getDaysUntilDate(values.deadlineAt);
    if (diffDays === null) {
      errors.deadlineAt = "Format tanggal deadline tidak valid.";
    } else if (diffDays < 0) {
      errors.deadlineAt = "Tanggal deadline tidak boleh di hari yang lewat.";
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
        "Tautan aset harus URL https:// yang valid (atau kosongkan).";
    }
  }

  return errors;
}

const INPUT_BASE =
  "mt-1.5 block min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors duration-150 focus:border-ink focus:outline-none";

function getInputBorder(hasError: boolean): string {
  return hasError
    ? "border-[#DC2626]"
    : "border-line-strong hover:border-ink-muted";
}

export function RequestForm() {
  const [values, setValues] = useState<CreateRequestInput>(createEmptyFormState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formAlert, setFormAlert] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmitSuccessPayload | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [sampleFilled, setSampleFilled] = useState(false);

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
  const isSlaMet =
    selectedLeadDays !== null && selectedLeadDays >= activeGuidance.minLeadDays;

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
        "A3 cetak (300 DPI CMYK) + versi 1080×1350 px (4:5) untuk IG Feed",
      copywriting:
        "Headline: Building Reliable Digital Products\nSubjudul: Seminar Nasional RnD x Event\nHari/Tanggal: Sabtu, 28 Des 2026, 13.00–16.00 WIB\nLokasi: Auditorium Lt. 4\nPembicara: Dimas Ardiansyah (Staff Product Engineer)\nCTA: Daftar gratis di s.id/seminar-produk26",
      assetDriveUrl:
        "https://drive.google.com/drive/folders/1SampleAssetSeminarProduk2026",
      deadlineAt: getLocalIsoDate(8),
    });
    setErrors({});
    setFormAlert(null);
    setSampleFilled(true);
    window.setTimeout(() => setSampleFilled(false), 2000);
  }

  async function handleCopyTicket(ticketId: string) {
    try {
      await navigator.clipboard.writeText(ticketId);
    } catch {
      const tempInput = document.createElement("input");
      tempInput.value = ticketId;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }
    setCopiedTicket(true);
    window.setTimeout(() => setCopiedTicket(false), 2400);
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
      setFormAlert("Periksa kembali kolom yang ditandai sebelum mengirim.");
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => ({}))) as {
        data?: PublicDesignRequest;
        ticketId?: string;
        manageUrl?: string;
        emailDeliveryMode?: string;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok) {
        if (response.status === 400 && body.errors) {
          setErrors(body.errors as FieldErrors);
          setFormAlert(
            body.error || "Sebagian data brief belum memenuhi format."
          );
          const firstErrorKey = Object.keys(body.errors)[0];
          const firstElement = formRef.current?.querySelector<HTMLElement>(
            `#field-${firstErrorKey}`
          );
          firstElement?.focus();
        } else {
          setFormAlert(
            body.error || "Gagal menyimpan permintaan. Silakan coba lagi."
          );
        }
        return;
      }

      if (!body.data || !body.ticketId) {
        setFormAlert(
          "Respons server tidak memuat kode tiket. Cek halaman Status."
        );
        return;
      }

      setSubmitted({
        ticketId: body.ticketId,
        data: body.data,
        manageUrl:
          body.manageUrl ||
          `/request/kelola?id=${encodeURIComponent(body.ticketId)}`,
        emailDeliveryMode: body.emailDeliveryMode || "DUMMY_LOG",
        requesterEmail: payload.requesterEmail,
      });
      setCopiedTicket(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormAlert("Koneksi terputus saat mengirim. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartAnother() {
    setSubmitted(null);
    setValues(createEmptyFormState());
    setErrors({});
    setFormAlert(null);
    setCopiedTicket(false);
  }

  /* Clean White Card Success Confirmation */
  if (submitted) {
    const { ticketId, data, manageUrl, emailDeliveryMode, requesterEmail } =
      submitted;
    return (
      <section
        aria-labelledby="confirmation-heading"
        className="mx-auto max-w-2xl rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F99D] px-3 py-1 text-xs font-semibold text-[#1A2E05]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tercatat di Antrean Tim PR</span>
            </div>
            <h1
              id="confirmation-heading"
              className="text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl"
            >
              Request Berhasil Dikirim
            </h1>
          </div>
          <StatusBadge status={data.status} size="md" />
        </div>

        {/* Monospace Ticket ID + Copy */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line-subtle bg-surface-2 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-ink-muted">Kode Tiket</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight tabular-nums text-ink sm:text-3xl">
              {ticketId}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopyTicket(ticketId)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink active:scale-[0.99]"
          >
            {copiedTicket ? (
              <>
                <Check
                  className="h-4 w-4 text-[#15803D]"
                  aria-hidden="true"
                />
                <span className="text-[#166534]">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <span>Salin Kode</span>
              </>
            )}
          </button>
        </div>

        {/* Email Delivery Notice */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-line-subtle bg-white px-4 py-3.5 text-xs text-ink-secondary">
          <Mail
            className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-medium text-ink">
              Konfirmasi &amp; Tautan Kelola dikirim ke{" "}
              <span className="font-mono">{requesterEmail}</span>
            </p>
            <p className="text-ink-muted">
              {emailDeliveryMode === "SMTP_SENT"
                ? "Cek inbox email Anda untuk tautan edit atau revisi mandiri tanpa login."
                : "Mode simulasi email aktif — Anda dapat langsung membuka tautan kelola di tombol bawah."}
            </p>
          </div>
        </div>

        {/* Summary */}
        <dl className="mt-6 divide-y divide-line-subtle border-y border-line-subtle text-sm">
          <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <dt className="text-xs text-ink-muted">Judul</dt>
            <dd className="break-words font-medium text-ink sm:text-right">
              {data.title}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-xs text-ink-muted">Divisi</dt>
            <dd className="text-right text-ink">{data.division}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-xs text-ink-muted">Format Media</dt>
            <dd className="text-right text-ink">{data.mediaFormat}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-xs text-ink-muted">Deadline</dt>
            <dd className="text-right font-mono text-xs font-medium tabular-nums text-ink">
              {formatDateId(data.deadlineAt)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-xs text-ink-muted">Waktu Masuk</dt>
            <dd className="text-right font-mono text-xs tabular-nums text-ink-secondary">
              {formatDateTimeId(data.submittedAt)} WIB
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <Link
            href={toRelativeManageHref(manageUrl)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Kelola / Edit Request Ini</span>
          </Link>

          <Link
            href={`/status?q=${encodeURIComponent(ticketId)}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-line-strong bg-white px-5 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink active:scale-[0.99]"
          >
            <span>Cek Status Publik</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleStartAnother}
            className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            Buat Request Baru
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* LEFT COLUMN (lg:col-span-7): Form Card */}
      <section className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] sm:p-7 lg:col-span-7">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle pb-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">
              Buat Request Desain
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Lengkapi brief di bawah — pratinjau di kanan menunjukkan tampilan
              yang diterima Tim PR.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleFillSample}
              disabled={isSubmitting}
              className="inline-flex min-h-[36px] items-center rounded-full border border-line-subtle bg-surface-2 px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50"
            >
              {sampleFilled ? "Contoh terisi" : "Isi Contoh"}
            </button>

            {EXTERNAL_GFORM_URL ? (
              <a
                href={EXTERNAL_GFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-ink-secondary transition-colors hover:text-ink hover:underline underline-offset-4"
              >
                <span>GForm Asli</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </header>

        {/* Closed-by-Default Tips Toggle */}
        <details className="group border-b border-line-subtle">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <span>Tips agar cepat ACC</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="space-y-3 pb-4 pt-1 text-xs leading-relaxed text-ink-secondary">
            <ul className="list-disc space-y-1 pl-4">
              <li>
                Tulis copywriting final lengkap (judul, tanggal, jam WIB,
                lokasi, dan CTA).
              </li>
              <li>
                Atur tautan Google Drive aset ke{" "}
                <em>Anyone with the link can view</em>.
              </li>
              <li>
                Perhatikan SLA:{" "}
                {SLA_RULES.map((r) => `${r.category} (${r.leadTime})`).join(
                  " · "
                )}
                .
              </li>
            </ul>
            <Link
              href="/panduan"
              className="inline-flex items-center gap-1 font-medium text-accent hover:text-accent-hover"
            >
              <span>Lihat panduan &amp; tabel ukuran</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </details>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-7"
        >
          {formAlert ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EF4444]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{formAlert}</span>
            </div>
          ) : null}

          {/* 01 Identitas Pemohon */}
          <fieldset className="space-y-4">
            <legend className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              01 · Identitas Pemohon
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="field-division"
                  className="block text-sm font-medium text-ink"
                >
                  Divisi <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="field-division"
                    name="division"
                    required
                    value={values.division}
                    onChange={(e) => updateField("division", e.target.value)}
                    aria-invalid={Boolean(errors.division)}
                    aria-describedby={
                      errors.division ? "error-division" : undefined
                    }
                    className={`block h-11 w-full appearance-none truncate rounded-xl border bg-white pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
                      Boolean(errors.division)
                    )}`}
                  >
                    <option value="">Pilih divisi</option>
                    {DIVISIONS.map((division) => (
                      <option key={division} value={division}>
                        {division}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
                {errors.division ? (
                  <p
                    id="error-division"
                    className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.division}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="field-requesterName"
                  className="block text-sm font-medium text-ink"
                >
                  Nama PIC Pemohon <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="field-requesterName"
                  name="requesterName"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Nadia Pramesti"
                  value={values.requesterName}
                  onChange={(e) => updateField("requesterName", e.target.value)}
                  aria-invalid={Boolean(errors.requesterName)}
                  aria-describedby={
                    errors.requesterName ? "error-requesterName" : undefined
                  }
                  className={`${INPUT_BASE} ${getInputBorder(
                    Boolean(errors.requesterName)
                  )}`}
                />
                {errors.requesterName ? (
                  <p
                    id="error-requesterName"
                    className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.requesterName}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="field-requesterContact"
                  className="block text-sm font-medium text-ink"
                >
                  WhatsApp Aktif <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="field-requesterContact"
                  name="requesterContact"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="0812-3456-7890"
                  value={values.requesterContact}
                  onChange={(e) =>
                    updateField("requesterContact", e.target.value)
                  }
                  aria-invalid={Boolean(errors.requesterContact)}
                  aria-describedby={
                    errors.requesterContact
                      ? "error-requesterContact"
                      : undefined
                  }
                  className={`${INPUT_BASE} font-mono tabular-nums placeholder:font-sans ${getInputBorder(
                    Boolean(errors.requesterContact)
                  )}`}
                />
                {errors.requesterContact ? (
                  <p
                    id="error-requesterContact"
                    className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.requesterContact}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="field-requesterEmail"
                  className="block text-sm font-medium text-ink"
                >
                  Email Aktif <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="field-requesterEmail"
                  name="requesterEmail"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama.divisi@org.local"
                  value={values.requesterEmail}
                  onChange={(e) =>
                    updateField("requesterEmail", e.target.value)
                  }
                  aria-invalid={Boolean(errors.requesterEmail)}
                  aria-describedby={
                    errors.requesterEmail ? "error-requesterEmail" : undefined
                  }
                  className={`${INPUT_BASE} ${getInputBorder(
                    Boolean(errors.requesterEmail)
                  )}`}
                />
                {errors.requesterEmail ? (
                  <p
                    id="error-requesterEmail"
                    className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.requesterEmail}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>

          {/* 02 Spesifikasi & Jadwal */}
          <fieldset className="space-y-4 border-t border-line-subtle pt-6">
            <legend className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              02 · Spesifikasi &amp; Jadwal
            </legend>

            <div>
              <label
                htmlFor="field-title"
                className="block text-sm font-medium text-ink"
              >
                Judul Permintaan <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="field-title"
                name="title"
                type="text"
                required
                placeholder="Poster Workshop UI/UX Design Systems 2026"
                value={values.title}
                onChange={(e) => updateField("title", e.target.value)}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "error-title" : undefined}
                className={`${INPUT_BASE} ${getInputBorder(
                  Boolean(errors.title)
                )}`}
              />
              {errors.title ? (
                <p
                  id="error-title"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="field-mediaFormat"
                  className="block text-sm font-medium text-ink"
                >
                  Format Media <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="relative mt-1.5">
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
                      errors.mediaFormat
                        ? "error-mediaFormat"
                        : "help-mediaFormat"
                    }
                    className={`block h-11 w-full appearance-none truncate rounded-xl border bg-white pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
                      Boolean(errors.mediaFormat)
                    )}`}
                  >
                    {MEDIA_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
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
                    className="mt-1.5 font-mono text-[11px] tabular-nums text-ink-muted"
                  >
                    SLA: {activeGuidance.slaLabel}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="field-deadlineAt"
                  className="block text-sm font-medium text-ink"
                >
                  Deadline Publikasi <span className="text-[#B91C1C]">*</span>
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
                    errors.deadlineAt
                      ? "error-deadlineAt"
                      : isTightSla
                        ? "warn-deadlineAt"
                        : undefined
                  }
                  className={`${INPUT_BASE} font-mono tabular-nums ${getInputBorder(
                    Boolean(errors.deadlineAt)
                  )}`}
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
                    id="warn-deadlineAt"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#92400E]"
                  >
                    <AlertTriangle
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      H-{selectedLeadDays} lebih singkat dari{" "}
                      {activeGuidance.slaLabel.toLowerCase()}.
                    </span>
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="field-dimensionsNote"
                className="block text-sm font-medium text-ink"
              >
                Catatan Ukuran &amp; Rasio{" "}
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
                  errors.dimensionsNote ? "error-dimensionsNote" : undefined
                }
                className={`${INPUT_BASE} ${getInputBorder(
                  Boolean(errors.dimensionsNote)
                )}`}
              />
              {errors.dimensionsNote ? (
                <p
                  id="error-dimensionsNote"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.dimensionsNote}
                </p>
              ) : null}
            </div>
          </fieldset>

          {/* 03 Copywriting & Aset */}
          <fieldset className="space-y-4 border-t border-line-subtle pt-6">
            <legend className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              03 · Copywriting &amp; Aset
            </legend>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="field-copywriting"
                  className="block text-sm font-medium text-ink"
                >
                  Teks Copywriting Final{" "}
                  <span className="text-[#B91C1C]">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                  {values.copywriting.trim().length} karakter
                </span>
              </div>
              <textarea
                id="field-copywriting"
                name="copywriting"
                rows={5}
                required
                placeholder="Headline, subjudul, tanggal & jam WIB, lokasi/tautan, pembicara, dan CTA final."
                value={values.copywriting}
                onChange={(e) => updateField("copywriting", e.target.value)}
                aria-invalid={Boolean(errors.copywriting)}
                aria-describedby={
                  errors.copywriting ? "error-copywriting" : undefined
                }
                className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
                  Boolean(errors.copywriting)
                )}`}
              />
              {errors.copywriting ? (
                <p
                  id="error-copywriting"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.copywriting}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="field-assetDriveUrl"
                className="block text-sm font-medium text-ink"
              >
                Link Google Drive Aset{" "}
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
                  errors.assetDriveUrl ? "error-assetDriveUrl" : undefined
                }
                className={`${INPUT_BASE} font-mono text-xs placeholder:font-sans placeholder:text-sm sm:text-sm ${getInputBorder(
                  Boolean(errors.assetDriveUrl)
                )}`}
              />
              {errors.assetDriveUrl ? (
                <p
                  id="error-assetDriveUrl"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.assetDriveUrl}
                </p>
              ) : null}
            </div>
          </fieldset>

          {/* Submit Row */}
          <div className="flex flex-col gap-3 border-t border-line-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink-muted">
              Tautan kelola pribadi akan dikirim otomatis ke email Anda.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Mengirim...</span>
                </>
              ) : (
                <>
                  <span>Kirim Request</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* RIGHT COLUMN (lg:col-span-5): Sticky Live Brief Preview */}
      <aside
        aria-label="Pratinjau Brief (Tampilan di Tim PR)"
        className="rounded-2xl border border-line-subtle bg-white p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] lg:sticky lg:top-24 lg:col-span-5"
      >
        {/* Top Live Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              Pratinjau Brief (Tampilan di Tim PR)
            </h2>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Otomatis diperbarui saat Anda mengisi formulir.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#15803D]"
              aria-hidden="true"
            />
            Pratinjau Langsung
          </span>
        </div>

        {/* Dynamic SLA Status Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status="Menunggu ACC" size="sm" />
          {isSlaMet ? (
            <span className="inline-flex items-center rounded-full bg-[#D9F99D] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#1A2E05]">
              SLA Terpenuhi (H-{selectedLeadDays})
            </span>
          ) : isTightSla ? (
            <span className="inline-flex items-center rounded-full bg-[#FEE2E2] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#991B1B]">
              SLA Mepet (H-{selectedLeadDays})
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-surface-2 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-ink-muted">
              Target {activeGuidance.slaLabel}
            </span>
          )}
        </div>

        {/* Simulated Ticket Header */}
        <div className="mt-4 rounded-xl border border-line-subtle bg-surface-2/80 p-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-muted">
            <span className="font-mono font-medium">REQ-2026-XXXX</span>
            <span aria-hidden="true">·</span>
            <span>{values.division || "Divisi belum dipilih"}</span>
          </div>

          <h3 className="mt-1.5 break-words text-base font-semibold leading-snug text-ink">
            {values.title.trim() || "Judul permintaan akan tampil di sini"}
          </h3>

          <dl className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-line-subtle pt-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[11px] text-ink-muted">Format &amp; Dimensi</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {values.mediaFormat}
              </dd>
              <dd className="mt-0.5 break-words text-[11px] text-ink-secondary">
                {values.dimensionsNote.trim() ||
                  activeGuidance.dimensionPlaceholder}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-muted">Deadline Publikasi</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums text-ink">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                  aria-hidden="true"
                />
                <span>
                  {values.deadlineAt
                    ? formatDateId(values.deadlineAt)
                    : "Belum ditentukan"}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Copywriting Block */}
        <div className="mt-4 space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Copywriting
          </p>
          <div className="max-h-44 overflow-y-auto rounded-xl border border-line-subtle bg-white p-3.5 text-xs leading-relaxed text-ink-secondary">
            {values.copywriting.trim() ? (
              <p className="whitespace-pre-line break-words">
                {values.copywriting.trim()}
              </p>
            ) : (
              <p className="italic text-ink-muted">
                Teks copywriting final akan ditampilkan utuh untuk desainer PR.
              </p>
            )}
          </div>
        </div>

        {/* Link Aset Block */}
        <div className="mt-4 space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Link Aset Drive
          </p>
          <div className="flex items-center gap-2 rounded-xl border border-line-subtle bg-white px-3.5 py-2.5 text-xs">
            <FolderOpen
              className="h-4 w-4 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            {values.assetDriveUrl?.trim() ? (
              <span className="truncate font-mono text-[11px] text-accent">
                {values.assetDriveUrl.trim()}
              </span>
            ) : (
              <span className="italic text-ink-muted">
                Opsional — belum dilampirkan
              </span>
            )}
          </div>
        </div>

        {/* Kontak Pemohon Block */}
        <div className="mt-4 rounded-xl border border-line-subtle bg-surface-2/60 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Kontak Pemohon
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Khusus Tim PR
            </span>
          </div>

          <dl className="mt-2.5 space-y-1.5 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">PIC</dt>
              <dd className="truncate font-medium text-ink">
                {values.requesterName.trim() || "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">WhatsApp</dt>
              <dd className="truncate font-mono text-[11px] tabular-nums text-ink-secondary">
                {values.requesterContact.trim() || "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">Email</dt>
              <dd className="truncate font-mono text-[11px] text-ink-secondary">
                {values.requesterEmail.trim() || "—"}
              </dd>
            </div>
          </dl>

          <p className="mt-2.5 border-t border-line-subtle pt-2 text-[11px] leading-relaxed text-ink-muted">
            Nomor WhatsApp &amp; email hanya terlihat oleh Tim PR dan tidak
            ditampilkan di halaman status publik.
          </p>
        </div>
      </aside>
    </div>
  );
}
