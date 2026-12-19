import type { MediaFormat, RequestStatus } from "@/types/reqpr";

export const REQUEST_STATUSES: readonly RequestStatus[] = [
  "Menunggu ACC",
  "Perlu Revisi Brief",
  "Diterima (ACC)",
  "Diproses",
  "Selesai",
] as const;

export const MEDIA_FORMATS: readonly MediaFormat[] = [
  "Poster Acara (A3 / 4:5)",
  "Feed Instagram (4:5 / 1:1)",
  "Instagram Story (9:16)",
  "Spanduk / Banner (Landscape)",
  "Pengumuman Resmi (PDF / 4:5)",
  "Paket Publikasi Lengkap",
] as const;

export const DIVISIONS: readonly string[] = [
  "Event & Activation",
  "Research & Development (RnD)",
  "Learning & Training (LnT)",
  "Human Resource (HRD)",
  "External Relations",
  "Marketing & Sponsorship",
  "Finance & Operations",
  "Teknologi & Infrastruktur",
] as const;

export const PR_DESIGNERS: readonly string[] = [
  "Raka Mahendra",
  "Alya Putri Maharani",
  "Dimas Prakoso",
  "Keisha Aurelia",
] as const;

/**
 * Token warna status memenuhi kontras WCAG 2.2 AA (>= 4.5:1)
 */
export const STATUS_META: Record<
  RequestStatus,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
    description: string;
  }
> = {
  "Menunggu ACC": {
    label: "Menunggu ACC",
    shortLabel: "Menunggu",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/40",
    dotClass: "bg-[#B45309]",
    description: "Brief sudah masuk antrean dan menunggu peninjauan tim PR.",
  },
  "Perlu Revisi Brief": {
    label: "Perlu Revisi Brief",
    shortLabel: "Revisi Brief",
    badgeClass: "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]/40",
    dotClass: "bg-[#B91C1C]",
    description: "Kelengkapan brief belum memenuhi syarat; cek catatan tim PR.",
  },
  "Diterima (ACC)": {
    label: "Diterima (ACC)",
    shortLabel: "ACC",
    badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#3B82F6]/40",
    dotClass: "bg-[#1D4ED8]",
    description: "Brief disetujui dan masuk daftar tunggu eksekusi desain.",
  },
  Diproses: {
    label: "Diproses",
    shortLabel: "Diproses",
    badgeClass: "bg-[#E0F2FE] text-[#075985] border-[#0284C7]/40",
    dotClass: "bg-[#0369A1]",
    description: "Sedang dikerjakan oleh desainer tim PR di Figma/Canva.",
  },
  Selesai: {
    label: "Selesai",
    shortLabel: "Selesai",
    badgeClass: "bg-[#DCFCE7] text-[#166534] border-[#22C55E]/40",
    dotClass: "bg-[#15803D]",
    description: "Desain final sudah diunggah ke Google Drive PR dan siap dipakai.",
  },
};

export const SLA_RULES = [
  {
    category: "Poster / Feed / Story Tunggal",
    leadTime: "Minimal H-5 hari kerja",
    triageTarget: "Respon ACC maks. 12 jam kerja",
  },
  {
    category: "Spanduk / Banner Cetak",
    leadTime: "Minimal H-7 hari kerja",
    triageTarget: "Respon ACC maks. 12 jam kerja",
  },
  {
    category: "Paket Publikasi Lengkap (Multi-Format)",
    leadTime: "Minimal H-10 hari kerja",
    triageTarget: "Respon ACC maks. 12 jam kerja",
  },
] as const;

export const DUMMY_PR_CREDENTIALS = {
  accessCode: "PR-CLUSTER1-2026",
  email: "pr@reqpr.local",
  password: "PR-Cluster1-2026",
} as const;
