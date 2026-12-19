# Session 03 — UI/UX Design & Shared UI Components (`ReqPR - WEB`)

- **Peran:** UI/UX Designer (I Putu Agus Nanda Pratama & Rifqi Setya Perdana)
- **Proyek:** ReqPR - WEB — Cluster 1 (*PR: Request Publikasi yang Tercecer*)
- **Status:** Selesai & Terverifikasi (`tsc --noEmit` lulus tanpa error)

---

## Ringkasan Output Sesi 03

1. **Design System & Token Specification (FigCraft Editorial Studio + WCAG 2.2 AA):**
   - Menetapkan arah visual *Editorial Studio* dengan permukaan hangat berjenjang (`#F8F7F4` → `#FFFFFF` → `#F1EFEA`), aksen tunggal Cobalt (`#1D4ED8`), tipografi `Plus Jakarta Sans` + `JetBrains Mono`, skala spasi ketat `4px/8px`, dan aturan radius konsentris.
   - Menghitung dan mengaudit rasio kontras warna secara matematis (W3C relative luminance): seluruh teks utama (`15.42:1`–`17.72:1`), teks sekunder (`9.09:1`–`10.44:1`), teks muted (`6.73:1`–`7.73:1`), aksen Cobalt (`6.16:1`–`8.72:1`), seluruh 5 status `STATUS_META` (`6.37:1`–`7.15:1` teks; `4.51:1`–`5.49:1` dot), dan alert `ErrorState` (`7.60:1`–`9.16:1`) melampaui ambang WCAG 2.2 AA.
   - Menerapkan larangan penuh terhadap *AI UI slop*: nol gradasi ungu-indigo, nol glowing blobs, nol emoji bullet headers di UI produk.

2. **Wireframe & User Flow Specification (`Desktop >= 1280px` & `Mobile >= 360px`):**
   - Menyusun diagram alur pengguna (Mermaid) untuk jalur pemohon tanpa login (`F1`–`F3`, `F7`) serta jalur operasional Tim PR & siklus 5 status (`Auth`, `F4/F5/F6/F8`, `F9/F10`).
   - Memverifikasi aturan **maksimal 2 klik dari Halaman Awal (`/`) ke Form Request (`/request`)**: 1 klik langsung dari Hero/Navbar dan 2 klik lewat halaman edukasi `/panduan`.
   - Menetapkan batas privasi `PublicDesignRequest` pada halaman `/status` (nomor WA & email pemohon disensor di UI publik).

3. **Matriks State & Audit Aksesibilitas / Anti-Slop:**
   - Mendokumentasikan 9 state (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `empty`, `error`, `overflow`) untuk komponen shared maupun kontrol halaman (`button`, form controls, tabel/kartu antrean, KPI cards).
   - Menyusun checklist verifikasi WCAG 2.2 AA (SC 1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.3.3, 2.4.7/2.4.11, 2.5.8, 4.1.3) dan audit FigCraft Anti-Slop.

4. **Implementasi Komponen UI Bersama (`web/src/components/shared/`):**
   - Seluruh komponen 100% mematuhi kontrak tipe di `web/src/types/ui.ts` dan konstanta `STATUS_META` di `web/src/lib/constants.ts`.
   - Pemakaian `"use client"` dibatasi ketat hanya pada komponen yang memakai hook/event (`Navbar.tsx` dan `StateFeedback.tsx`), sementara `StatusBadge.tsx` dan `Footer.tsx` tetap *Server Component-compatible*.
   - Seluruh tombol aksi memenuhi `min-h-[40px]` dan seluruh target navigasi mobile memenuhi `min-h-[44px]`.

---

## Daftar Seluruh File yang Dibuat

### Dokumentasi Desain (`roles/03-ui-ux/`)
1. `roles/03-ui-ux/01-design-system-dan-tokens.md` — Visual thesis, tabel token warna + rasio kontras WCAG 2.2 AA, skala tipografi, grid spasi `4px/8px`, aturan radius konsentris, dan aturan komponen/motion.
2. `roles/03-ui-ux/02-wireframe-dan-user-flow.md` — Diagram Mermaid user flow, audit aturan maksimal 2 klik (`/` → `/request`), serta spesifikasi wireframe Desktop (`>= 1280px`) & Mobile (`>= 360px`) untuk `F1`, `F2`, `F3`, `F7`, `Auth`, `F4/F5/F6/F8`, dan `F9/F10`.
3. `roles/03-ui-ux/03-state-matrix-dan-accessibility-audit.md` — Matriks 9 state komponen kunci, pengendalian overflow/edge cases, checklist audit WCAG 2.2 AA, dan checklist anti-slop FigCraft.

### Komponen UI Bersama (`web/src/components/shared/`)
4. `web/src/components/shared/Navbar.tsx` — Named export `Navbar` (`variant="portal" | "pr"`, active highlight via `usePathname()`, mobile hamburger drawer `min-h-[44px]`, Escape-to-close, `prUserName` & `onLogout`).
5. `web/src/components/shared/StatusBadge.tsx` — Named export `StatusBadge` (`size="sm" | "md"`, konsumsi `STATUS_META`, dot indikator + label kontras AA+).
6. `web/src/components/shared/StateFeedback.tsx` — Named exports `TableSkeleton`, `CardSkeleton`, `EmptyState` (`actionHref` / `onAction`), dan `ErrorState` (inline red alert AA+ dengan tombol `Coba Lagi` `min-h-[40px]`).
7. `web/src/components/shared/Footer.tsx` — Named export `Footer` (`ReqPR - WEB • Cluster 1`, `Mode Data Dummy Lokal`, tautan cepat `/panduan`, `/status`, `/pr`).
8. `web/src/components/shared/index.ts` — Barrel re-export `Navbar`, `Footer`, `StatusBadge`, `TableSkeleton`, `CardSkeleton`, `EmptyState`, `ErrorState`.

### Ringkasan Sesi (`sessions/session-03-ui-ux/`)
9. `sessions/session-03-ui-ux/SESSION_SUMMARY.md` — Dokumen ringkasan sesi ini.

---

## Verifikasi Teknis
- `npm run typecheck` (`tsc --noEmit` di `web/`): **LULUS (exit code 0)**.
- Batasan kepemilikan file: Seluruh perubahan hanya berada di `roles/03-ui-ux/`, `sessions/session-03-ui-ux/`, dan `web/src/components/shared/`.
