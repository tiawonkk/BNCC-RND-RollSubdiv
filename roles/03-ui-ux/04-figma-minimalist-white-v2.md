# Update Desain v2 — Minimalist Pure White & File Figma Live

- **URL File Figma Live:** https://www.figma.com/design/M2oqDpqowMe7ALpE4GiAvv
- **Nama File:** `ReqPR - WEB • Minimalist UI/UX (Cluster 1)`
- **Halaman di Figma:**
  1. `01 · Design System & Components` — 26 variabel lokal (`ReqPR Minimalist Tokens`), `Button/Primary`, `Button/Secondary`, `StatusBadge` (5 varian WCAG 2.2 AA), `Navbar/Portal`, `Navbar/PR`, `Disclosure/CollapsibleRow`, dan board token/tipografi (`Plus Jakarta Sans` + `JetBrains Mono`).
  2. `02 · Portal Pemohon (Desktop & Mobile)` — Layar editable `F1` Beranda, `F2` Panduan Brief, `F3` Form Request, `F7` Cek Status Publik (Desktop `1280px`), serta `Mobile 375 · F1 Beranda`.
  3. `03 · Dashboard Tim PR (Desktop)` — Layar editable `Auth` Login PR, `F4`–`F8` Antrean PR + Triage Drawer, dan `F9`–`F10` Statistik KPI + Email Outbox.

## Perubahan Utama dari v1 ke v2 (Masukan User)
1. **Latar Belakang Putih Bersih (`#FFFFFF`):** `--bg-canvas` dan seluruh halaman diubah dari `#F8F7F4` menjadi `#FFFFFF` dengan garis pemisah ultra-tipis `#EBEDF0` (`--border-subtle`) dan hover halus `#FAFAFA`.
2. **Pengurangan Teks & Kebisingan Visual (~70% lebih ringkas):** Menghapus kotak bersarang, sidebar ramai di halaman form, dan 5 kartu KPI besar di dashboard PR (diganti strip filter status 1 baris yang ringan).
3. **Progressive Disclosure (Deskripsi Bisa Disembunyikan):**
   - Ketentuan SLA & rincian alur di Beranda (`/`) tersembunyi default dalam accordion.
   - Detail tiap checklist, Tabel Ukuran/Rasio Media, dan Contoh Brief Benar vs Revisi di `/panduan` tersembunyi default dalam toggle.
   - Tips pengisian di `/request` tersembunyi default.
   - Detail brief & catatan revisi di `/status` tersembunyi per baris dan terbuka saat diklik.
   - Copywriting panjang & riwayat timestamp di Drawer Triage `/pr` serta pratinjau isi email di Outbox `/pr/statistik` tersembunyi default dan terbuka saat diklik.
4. **Catatan Referensi Pinterest:** Akses penelusuran langsung Pinterest terhalang login wall wajib (`AUTH_REQUIRED`), sehingga inspirasi visual putih minimalis diambil dari pola desain terverifikasi (kanvas `#FFFFFF`, whitespace lega, tipografi gelap tajam `#111827`, CTA monokrom bersih, garis pembatas 1px, dan progressive disclosure) dipadukan dengan standar `figcraft-anti-slop-ui`.
