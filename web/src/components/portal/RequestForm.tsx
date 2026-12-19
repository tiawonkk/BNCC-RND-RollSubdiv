"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { DIVISIONS, MEDIA_FORMATS, SLA_RULES } from "@/lib/constants";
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
  "mt-1.5 block min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors duration-150 focus:border-ink focus:outline-none";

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
        "Headline: Building Reliable Digital Products | Subjudul: Seminar Nasional RnD x Event | Hari/Tanggal: Sabtu, 28 Des 2026, 13.00–16.00 WIB | Lokasi: Auditorium Lt. 4 | Pembicara: Dimas Ardiansyah (Staff Product Engineer) | CTA: Daftar gratis di s.id/seminar-produk26",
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

  /* Minimalist Success Confirmation */
  if (submitted) {
    const { ticketId, data } = submitted;
    return (
      <section aria-labelledby="confirmation-heading" className="bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Tercatat di Antrean PR</span>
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
        <div className="flex flex-col gap-4 rounded-xl border border-line-subtle bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-ink-muted">Kode Tiket</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight tabular-nums text-ink sm:text-3xl">
              {ticketId}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopyTicket(ticketId)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line-subtle bg-white px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong active:scale-[0.99]"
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

        {/* Hairline Summary */}
        <dl className="mt-8 divide-y divide-line-subtle border-y border-line-subtle text-sm">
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
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={`/status?q=${encodeURIComponent(ticketId)}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ink px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99]"
          >
            Cek Status Tiket
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleStartAnother}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line-subtle bg-white px-5 text-sm font-medium text-ink transition-colors duration-150 hover:border-line-strong active:scale-[0.99]"
          >
            Buat Request Baru
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-white">
      {/* Thin Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle pb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-ink">
            Buat Request Desain
          </h1>
          <span className="inline-flex items-center rounded-full border border-line-subtle bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
            Mode Dummy
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleFillSample}
            disabled={isSubmitting}
            className="inline-flex min-h-[36px] items-center text-xs font-medium text-ink-secondary transition-colors hover:text-ink hover:underline underline-offset-4 disabled:opacity-50"
          >
            {sampleFilled ? "Contoh terisi" : "Isi contoh"}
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
              Tulis copywriting final lengkap (judul, tanggal, jam WIB, lokasi,
              dan CTA).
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
        className="mt-8 space-y-8"
      >
        {formAlert ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#EF4444]/35 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formAlert}</span>
          </div>
        ) : null}

        {/* Identitas Pemohon */}
        <fieldset className="space-y-5">
          <legend className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            01 · Identitas Pemohon
          </legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                  className={`block h-11 w-full appearance-none truncate rounded-lg border bg-white pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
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
                  errors.requesterContact ? "error-requesterContact" : undefined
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
                onChange={(e) => updateField("requesterEmail", e.target.value)}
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

        {/* Spesifikasi Desain */}
        <fieldset className="space-y-5 border-t border-line-subtle pt-8">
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

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                    errors.mediaFormat ? "error-mediaFormat" : "help-mediaFormat"
                  }
                  className={`block h-11 w-full appearance-none truncate rounded-lg border bg-white pl-3.5 pr-9 text-sm text-ink transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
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

        {/* Materi Brief */}
        <fieldset className="space-y-5 border-t border-line-subtle pt-8">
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
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 transition-colors duration-150 focus:border-ink focus:outline-none ${getInputBorder(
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
        <div className="flex flex-col gap-4 border-t border-line-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            Kontak WA &amp; email disembunyikan dari halaman status publik.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-ink px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mengirim...</span>
              </>
            ) : (
              <span>Kirim Request</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
