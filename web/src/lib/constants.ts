import type { MediaFormat, PRTeamMember, RequestStatus } from "@/types/reqpr";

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

export const PR_TEAM_MEMBERS: readonly PRTeamMember[] = [
  {
    id: "pr-raka",
    name: "Raka Mahendra",
    role: "Koordinator PR & Lead Designer",
    specialization: "Poster Acara & Paket Publikasi Lengkap",
    jobdesk: [
      "Triage & ACC seluruh brief masuk sebelum masuk antrean produksi",
      "Menangani desain poster utama (A3/4:5) dan paket publikasi multi-format",
      "Quality check akhir sebelum unggah ke Google Drive arsip PR",
    ],
    capacityTarget: 4,
  },
  {
    id: "pr-alya",
    name: "Alya Putri Maharani",
    role: "Social Media & Campaign Designer",
    specialization: "Feed Instagram Carousel & IG Story 9:16",
    jobdesk: [
      "Mendesain konten carousel Instagram (4:5 / 1:1) & countdown IG Story (9:16)",
      "Menjaga konsistensi grid visual, tipografi, dan safe-zone media sosial",
      "Adaptasi ukuran materi kampanye dari poster utama ke kanal digital",
    ],
    capacityTarget: 4,
  },
  {
    id: "pr-dimas",
    name: "Dimas Prakoso",
    role: "Editorial & Official Announcement Designer",
    specialization: "Pengumuman Resmi (PDF/4:5) & Infografis",
    jobdesk: [
      "Menyusun materi pengumuman resmi organisasi (PDF interaktif & feed)",
      "Membuat infografis data, jadwal townhall, dan publikasi internal",
      "Mengelola penamaan file arsip serta verifikasi tautan Google Drive",
    ],
    capacityTarget: 3,
  },
  {
    id: "pr-keisha",
    name: "Keisha Aurelia",
    role: "Print Media & Brand Collateral Designer",
    specialization: "Spanduk, X-Banner & Materi Cetak CMYK",
    jobdesk: [
      "Mendesain spanduk, X-Banner, dan backdrop acara siap cetak (CMYK/bleed)",
      "Verifikasi resolusi logo mitra/sponsor serta kelengkapan aset cetak",
      "Koordinasi spesifikasi cetak bersama divisi Event & External Relations",
    ],
    capacityTarget: 3,
  },
] as const;

export const PR_DESIGNERS: readonly string[] = PR_TEAM_MEMBERS.map(
  (m) => m.name
);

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
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/35",
    dotClass: "bg-[#B45309]",
    description: "Brief masuk antrean dan menunggu peninjauan tim PR.",
  },
  "Perlu Revisi Brief": {
    label: "Perlu Revisi Brief",
    shortLabel: "Revisi",
    badgeClass: "bg-[#FEE2E2] text-[#991B1B] border-[#EF4444]/35",
    dotClass: "bg-[#B91C1C]",
    description: "Brief perlu dilengkapi; edit kembali memakai ID & token email.",
  },
  "Diterima (ACC)": {
    label: "Diterima (ACC)",
    shortLabel: "ACC",
    badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#3B82F6]/35",
    dotClass: "bg-[#1D4ED8]",
    description: "Brief disetujui dan masuk daftar tunggu eksekusi desain.",
  },
  Diproses: {
    label: "Diproses",
    shortLabel: "Diproses",
    badgeClass: "bg-[#E0F2FE] text-[#075985] border-[#0284C7]/35",
    dotClass: "bg-[#0369A1]",
    description: "Sedang dikerjakan oleh desainer tim PR di Figma/Canva.",
  },
  Selesai: {
    label: "Selesai",
    shortLabel: "Selesai",
    badgeClass: "bg-[#DCFCE7] text-[#166534] border-[#22C55E]/35",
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
