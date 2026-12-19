# Session 00 — Foundation & Contract Lock

- **Peran Koordinator:** Arsitek Fondasi & Pengunci Kontrak Bersama
- **Status:** Selesai

## Deliverable yang Dihasilkan
1. Inisialisasi repositori Git (`main`) dan struktur direktori terpisah per role (`roles/01-*` s.d. `roles/05-*`) dan per sesi (`sessions/session-00-*` s.d. `sessions/session-07-*`).
2. Scaffold aplikasi Next.js App Router + TypeScript + Tailwind CSS + Vitest + `xlsx` di `web/`.
3. Penguncian kontrak data bersama pada `web/src/types/reqpr.ts`, kontrak komponen UI pada `web/src/types/ui.ts`, konstanta enum & status WCAG AA pada `web/src/lib/constants.ts`, dan 14 entri data dummy realistis + 6 log notifikasi pada `web/data/seed.json`.
4. Konfigurasi design tokens dasar (surface warm editorial `#F8F7F4`, accent `#1D4ED8`, tipografi `Plus Jakarta Sans` + `JetBrains Mono`, `tabular-nums`, dan `focus-visible`) pada `web/src/app/globals.css` dan `web/src/app/layout.tsx`.

## Keputusan Kontrak Utama (Dipakai Seluruh Cabang)
- **Enum Status Baku (5 Status):** `Menunggu ACC`, `Perlu Revisi Brief`, `Diterima (ACC)`, `Diproses`, `Selesai`.
- **Format ID Tiket:** `REQ-YYYYMM-NNN` (stabil terhadap pengurutan baris).
- **Batasan Privasi F7 (`PublicDesignRequest`):** Field `requesterContact` dan `requesterEmail` wajib disensor di layer API publik.
- **Mode Penyimpanan:** `dummy` (lokal JSON/XLSX) dengan adapter yang kompatibel untuk migrasi ke Google Sheets API via `.env`.
