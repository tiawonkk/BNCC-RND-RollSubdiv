# Checklist Validasi Baseline & Rumus KPI (`ReqPR - WEB`)

- **Proyek:** ReqPR - WEB (Cluster 1 — PR: Request Publikasi yang Tercecer)
- **Peran:** System Analyst (Christian Immanuel Valerio & Dewi Salsabila Ramadhani)
- **Acuan Data Master:** Sheet `Responses_Master` (`A:T`) & `Rekap_KPI_Bulanan` pada `ReqPR_Master`

---

## 1. Pemisahan Status Bukti (Epistemic Discipline)

Sebelum sistem diluncurkan ke seluruh divisi, angka baseline yang tertulis pada PRD Bagian 5 berstatus **`[Asumsi awal — Hipotesis Pra-Pengukuran]`** dan **tidak boleh** dipakai sebagai angka perbandingan resmi sebelum diverifikasi melalui audit data historis.

| Kategori Data | Status Bukti | Fungsi Penggunaan |
| :--- | :--- | :--- |
| Angka estimasi pada PRD Bagian 5 | **Hipotesis / Asumsi Awal** | Acuan awal penyusunan target KPI sebelum rilis |
| Hasil audit riwayat chat & arsip PR 30–60 hari terakhir | **Fakta Empiris Baseline (Pra-Rilis)** | Pembanding sah (*pre-release benchmark*) terhadap performa bulan pertama `ReqPR - WEB` |
| Data 14 tiket pada `web/data/seed.json` & `ReqPR_Master_Dummy.xlsx` | **Data Simulasi Dummy** | Pengujian rumus spreadsheet, antarmuka web, dan unit test — **bukan** data operasional aktual |

---

## 2. Rencana Validasi Data Historis Pra-Rilis (Baseline Audit)

Validasi dilaksanakan oleh System Analyst bersama Koordinator PR selama 3–5 hari kerja sebelum tanggal *go-live* `ReqPR - WEB`.

### 2.1 Protokol Pengambilan Sampel & Sumber Data
1. **Rentang Observasi:** Minimal **1 siklus bulan penuh terakhir** (atau 60 hari kalender bila volume bulanan < 20 tiket) dengan target ukuran sampel minimal **$N \ge 30$ request publikasi unik**.
2. **Sumber Jejak Historis yang Diaudit:**
   - Riwayat grup WhatsApp/LINE koordinasi pengurus & divisi.
   - Chat pribadi (*DM*) yang masuk ke Koordinator PR dan tiap desainer PR.
   - Formulir/spreadsheet lama atau folder Google Drive hasil desain bulan berjalan.
3. **Definisi Unit Analisis (Anti-Duplikasi):**
   Satu baris audit = satu kebutuhan publikasi unik dari satu divisi untuk satu acara/materi. Jika pemohon mengirim pesan di grup WA lalu menindaklanjuti lewat DM ke desainer untuk poster yang sama, keduanya dihitung sebagai **1 request** dengan kanal asal dicatat sesuai kanal pertama kali permintaan masuk.

### 2.2 Checklist Eksekusi Validasi Baseline Pra-Rilis

| No | Langkah Validasi | Pertanyaan Empiris yang Dijawab | Bukti Keluaran yang Dicatat | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Inventarisasi total volume request historis | Berapa rata-rata jumlah request desain per bulan ($N_{\text{hist}}$) di seluruh divisi? | Daftar ID acara, divisi, dan tanggal permintaan pertama | `[ ]` |
| 2 | Pemetaan sebaran kanal pengajuan lama | Berapa persen permintaan yang sebelumnya masuk via chat informal (WA/LINE/DM) vs kanal terstruktur (GForm lama/email)? | Proporsi `% Informal` vs `% Terstruktur` beserta selang kepercayaan / rincian divisi | `[ ]` |
| 3 | Pengukuran waktu respon triage historis | Berapa **median** (dan persentil ke-90 / P90) waktu dari pesan pertama pemohon hingga tim PR mengonfirmasi sanggup/ACC? | Nilai median (jam kerja), IQR, P90, dan jumlah data yang tidak memiliki stempel waktu jelas (*missing timestamp*) | `[ ]` |
| 4 | Audit kelengkapan brief awal (*first-pass*) | Berapa persen permintaan historis yang sejak awal langsung lengkap (ada teks final, ukuran, deadline, aset) tanpa bolak-balik tanya di chat? | Persentase *First-Pass Complete Brief* & 3 penyebab revisi terbanyak | `[ ]` |
| 5 | Audit keterlacakan arsip hasil final | Dari seluruh desain yang selesai pada periode audit, berapa persen yang file finalnya tersimpan rapi di Google Drive PR (bukan hanya terkirim via chat/kompresi WA)? | Persentase arsip Drive valid terhadap total desain selesai | `[ ]` |
| 6 | Pemeriksaan *Confounding Variables* | Apakah periode sampel bertepatan dengan lonjakan acara besar (misal pekan ujian, penerimaan anggota baru, atau libur semester)? | Catatan konteks musiman agar tidak membiaskan target bulanan normal | `[ ]` |
| 7 | Penandatanganan *Baseline Sign-Off* | Apakah target 3 KPI utama (>= 95%, <= 12 jam kerja untuk 90% brief lengkap, 100% link GDrive) realistis terhadap kapasitas aktual 4 desainer PR? | Persetujuan tertulis Project Leader & Koordinator PR sebelum rilis | `[ ]` |

### 2.3 Mitigasi Risiko Bias Pengukuran Pasca-Rilis
- **Risiko "Adopsi Semu 100%" pada KPI #1:** Jika KPI #1 hanya dihitung dari kolom `T` (`Source Channel`) di dalam `Responses_Master`, maka permintaan "jalur belakang" via chat pribadi yang tidak pernah masuk spreadsheet tidak akan terlihat.
  - **Mitigasi:** Pada akhir setiap bulan, Koordinator PR wajib mengisi 1 sel audit manual (**`Request Jalur Informal / Shadow Requests`**) di `Rekap_KPI_Bulanan` berdasarkan rekap pengecualian di luar sistem. Rumus adopsi resmi menggabungkan total baris `Responses_Master` ditambah jumlah *shadow request* tersebut.
- **Risiko Inflasi Waktu Akhir Pekan pada KPI #2:** Request yang disubmit Sabtu malam dan di-ACC Senin pukul 10.00 WIB memiliki selisih kalender ~38 jam, padahal hanya memakai **1 jam kerja efektif**.
  - **Mitigasi:** Sediakan rumus **Jam Kerja Efektif** berbasis `NETWORKDAYS.INTL` sebagai acuan resmi penilaian SLA, didampingi metrik jam kalender untuk keterbacaan lintas perangkat.
- **Risiko Status `Selesai` Tanpa Tautan Valid pada KPI #3:**
  - **Mitigasi:** Ditegakkan secara preventif melalui validasi di backend API `PATCH /api/requests/[ticketId]` dan script `onStatusChangeNotify(e)` di Google Sheets yang menolak status `Selesai` bila kolom `S` belum diawali `https://drive.google.com/`.

---

## 3. Rumus Formula Siap Pakai untuk 3 KPI Utama

Seluruh rumus berikut mengacu pada kontrak kolom tetap sheet `Responses_Master` (`A:T`):
- `A` = `Timestamp Submit`
- `K` = `Tanggal Deadline`
- `L` = `Ticket ID`
- `M` = `Status`
- `P` = `Timestamp ACC`
- `Q` = `Timestamp Selesai`
- `S` = `Link Hasil GDrive`
- `T` = `Source Channel`

> **Catatan Regional Excel Indonesia:** Jika Microsoft Excel menggunakan pengaturan regional Indonesia (pemisah argumen titik koma `;`), ganti tanda koma `,` pada rumus di bawah menjadi `;`. Google Sheets dengan lokal *United States* dan file `.xlsx` standar menggunakan koma `,`.

---

### KPI 1 — Persentase Request Masuk via `ReqPR - WEB` (Target: `>= 95%`)

#### A. Rumus Otomatis Berbasis Master Sheet (Google Sheets & Excel)
Mengukur proporsi tiket di `Responses_Master` yang berasal dari portal `ReqPR - WEB`:
```excel
=IFERROR(COUNTIF(Responses_Master!T2:T1000,"ReqPR - WEB")/COUNTA(Responses_Master!L2:L1000),0)
```

#### B. Rumus Audit Bulanan Lengkap Termasuk *Shadow Requests* (Disarankan untuk Laporan Resmi)
Misalkan sel `Rekap_KPI_Bulanan!C4` menampung jumlah request informal di luar sistem (WA/LINE) hasil rekonsiliasi akhir bulan (`0` jika nihil):
```excel
=IFERROR(COUNTIF(Responses_Master!T2:T1000,"ReqPR - WEB")/(COUNTA(Responses_Master!L2:L1000)+C4),0)
```

#### C. Varian Filter Bulan Tertentu (Google Sheets & Excel)
Misalkan `B2` berisi tanggal awal bulan (misal `2026-12-01`):
```excel
=IFERROR(COUNTIFS(Responses_Master!T2:T1000,"ReqPR - WEB",Responses_Master!A2:A1000,">="&B2,Responses_Master!A2:A1000,"<"&EDATE(B2,1))/COUNTIFS(Responses_Master!L2:L1000,"<>",Responses_Master!A2:A1000,">="&B2,Responses_Master!A2:A1000,"<"&EDATE(B2,1)),0)
```

#### D. Status Capaian Otomatis
```excel
=IF(C7>=0.95,"TERCAPAI","PERLU PERBAIKAN")
```
*(Ganti `C7` dengan sel hasil persentase KPI 1).*

---

### KPI 2 — Median Waktu `Timestamp Submit` ke `Timestamp ACC` (Target: `<= 12 jam kerja` untuk `>= 90%` brief lengkap)

Untuk menghindari error `#VALUE!` pada versi Microsoft Excel non-365 (yang membutuhkan *CSE Array Formula*), perhitungan dibagi menjadi **tabel helper per baris** pada sheet `Rekap_KPI_Bulanan` (kolom helper, bukan menambah kolom di `Responses_Master`) lalu diagregasi dengan `MEDIAN` dan `COUNTIFS`.

#### A. Varian 1 — Jam Kerja Efektif (*Business Hours*: Senin–Jumat, 09.00–17.00 WIB) [Acuan Resmi SLA]
Rumus per baris pada kolom helper (misal baris `i` mengacu pada `Responses_Master!A2` dan `Responses_Master!P2`; daftar hari libur opsional di `Rekap_KPI_Bulanan!$L$2:$L$20`, atau hilangkan argumen libur bila belum diisi):

```excel
=IF(AND(ISNUMBER(Responses_Master!A2),ISNUMBER(Responses_Master!P2)),ROUND(MAX(0,((NETWORKDAYS.INTL(INT(Responses_Master!A2),INT(Responses_Master!P2),1)-1)*(17/24-9/24)+IF(NETWORKDAYS.INTL(INT(Responses_Master!P2),INT(Responses_Master!P2),1),MEDIAN(MOD(Responses_Master!P2,1),9/24,17/24),17/24)-IF(NETWORKDAYS.INTL(INT(Responses_Master!A2),INT(Responses_Master!A2),1),MEDIAN(MOD(Responses_Master!A2,1),9/24,17/24),9/24))*24),2),"")
```
*Sifat matematis rumus ini:*
- Permintaan yang masuk di akhir pekan (Sabtu/Minggu) otomatis memulai hitungan jam kerja pada Senin pukul `09.00`.
- Permintaan yang masuk setelah pukul `17.00` otomatis memulai hitungan pada hari kerja berikutnya pukul `09.00`.
- Permintaan yang masuk dan di-ACC pada akhir pekan yang sama menghasilkan `0` jam kerja (tidak pernah negatif).

#### B. Varian 2 — Jam Kalender (*Elapsed Calendar Hours*, Universal & Sederhana)
Digunakan pada `ReqPR_Master_Dummy.xlsx` dan `Rekap_KPI_Bulanan` sebagai pembanding langsung waktu tunggu aktual pemohon (termasuk di luar jam kerja):

- **Kolom Helper Durasi Kalender per Baris (`Rekap_KPI_Bulanan!C44:C243`, mengacu pada `Responses_Master!A2:P201`):**
  ```excel
  =IF(AND(ISNUMBER(Responses_Master!A2),ISNUMBER(Responses_Master!P2)),ROUND((Responses_Master!P2-Responses_Master!A2)*24,2),"")
  ```
- **Median Waktu Triage — Jam Kerja (`C8`, mengacu kolom helper `D44:D243`):**
  ```excel
  =IFERROR(MEDIAN(D44:D243),0)
  ```
- **Persentase Brief ACC dalam `<= 12` Jam Kerja (`C9`):**
  ```excel
  =IFERROR(COUNTIFS(D44:D243,"<=12",D44:D243,">=0")/COUNT(D44:D243),0)
  ```
- **Median Waktu Triage — Jam Kalender / Pembanding (`C10`, mengacu kolom helper `C44:C243`):**
  ```excel
  =IFERROR(MEDIAN(C44:C243),0)
  ```

#### C. Varian Formula Tunggal Google Sheets (Tanpa Helper)
Khusus Google Sheets jika tidak ingin memakai tabel helper:
```excel
=IFERROR(ARRAYFORMULA(MEDIAN(IF((Responses_Master!P2:P1000<>"")*(Responses_Master!A2:A1000<>""),(Responses_Master!P2:P1000-Responses_Master!A2:A1000)*24))),0)
```
Dan persentase `<= 12` jam:
```excel
=IFERROR(SUMPRODUCT((Responses_Master!P2:P1000<>"")*(Responses_Master!A2:A1000<>"")*(((Responses_Master!P2:P1000-Responses_Master!A2:A1000)*24)<=12))/COUNT(Responses_Master!P2:P1000),0)
```

#### D. Status Capaian Otomatis KPI 2
```excel
=IF(AND(C8<=12,C9>=0.9),"TERCAPAI","PERLU PERBAIKAN")
```
*(Dengan `C8` = Median jam triage dan `C9` = persentase tiket ACC `<= 12` jam).*

---

### KPI 3 — Rasio Tiket `Selesai` dengan `Link Hasil GDrive` Valid (Target: `100%`)

#### A. Rumus Kompatibel Google Sheets & Microsoft Excel
Memeriksa seluruh baris berstatus `Selesai` yang kolom `S` (`Link Hasil GDrive`) diawali `https://drive.google.com/`:
```excel
=IFERROR(COUNTIFS(Responses_Master!M2:M1000,"Selesai",Responses_Master!S2:S1000,"https://drive.google.com/*")/COUNTIF(Responses_Master!M2:M1000,"Selesai"),0)
```

#### B. Varian Strict Regex (Khusus Google Sheets)
Memastikan URL tidak sekadar beranda Google Drive, melainkan mengarah langsung ke folder (`/drive/folders/...`) atau berkas (`/file/d/...`):
```excel
=IFERROR(SUMPRODUCT((Responses_Master!M2:M1000="Selesai")*(REGEXMATCH(TO_TEXT(Responses_Master!S2:S1000),"^https://drive\.google\.com/(drive/folders/|file/d/)[A-Za-z0-9_-]+")))/COUNTIF(Responses_Master!M2:M1000,"Selesai"),0)
```

#### C. Status Capaian Otomatis KPI 3 (`E11`)
```excel
=IF(COUNTIF(Responses_Master!M2:M1000,"Selesai")=0,"BELUM ADA SELESAI",IF(C11>=1,"TERCAPAI","PERLU PERBAIKAN"))
```

---

### KPI Pendukung — Ketepatan Waktu Penyelesaian (*On-Time Completion Rate*)

Selaras dengan `MonthlyStatsResponse.kpi.onTimeCompletionRatePct` di `web/src/types/reqpr.ts`. Sebuah tiket `Selesai` dihitung tepat waktu apabila tanggal pada `Timestamp Selesai` (`INT(Q)`) `<=` `Tanggal Deadline` (`K`):

- **Kolom Helper Tepat Waktu per Baris (`E44:E243`; `1` = Tepat Waktu, `0` = Terlambat, `""` = Belum Selesai):**
  ```excel
  =IF(AND(Responses_Master!M2="Selesai",ISNUMBER(Responses_Master!Q2),ISNUMBER(Responses_Master!K2)),IF(INT(Responses_Master!Q2)<=INT(Responses_Master!K2),1,0),"")
  ```
- **Persentase Tepat Waktu (`C12`):**
  ```excel
  =IFERROR(SUM(E44:E243)/COUNT(E44:E243),0)
  ```

---

## 4. Referensi Hasil Perhitungan pada Data Simulasi (`web/data/seed.json`)

> **Peringatan Epistemik:** Angka di bawah ini adalah hasil verifikasi rumus pada **14 tiket simulasi dummy** (`seed.json`, dikonversi ke zona waktu WIB / UTC+7) untuk memastikan rumus di `ReqPR_Master_Dummy.xlsx` bekerja akurat. Angka ini **bukan** data baseline operasional aktual.

| Indikator | Pembilang / Penyebut (Data Seed) | Hasil Terverifikasi | Target KPI | Status Simulasi |
| :--- | :--- | :---: | :---: | :---: |
| **KPI 1 (`C7`):** Adopsi `ReqPR - WEB` (internal master) | `12` (`ReqPR - WEB`) / `14` (total tiket; 2 via `GForm Terintegrasi`; shadow request = `0`) | **85,71%** | `>= 95%` | Perlu Perbaikan (Simulasi) |
| **KPI 2a (`C8`):** Median Waktu Submit -> ACC (Jam Kerja 09.00–17.00 WIB) | Median dari 9 tiket ACC (`0.00`, `0.00`, `3.25`, `3.33`, **`3.50`**, `3.75`, `4.33`, `4.50`, `5.17` jam kerja; 2 tiket diproses akhir pekan) | **3,50 jam** | `<= 12 jam kerja` | Tercapai (Simulasi) |
| **KPI 2b (`C9`):** Proporsi Brief ACC `<= 12` Jam Kerja | `9` tiket `<= 12` jam kerja / `9` tiket ter-ACC | **100,00%** | `>= 90%` | Tercapai (Simulasi) |
| **KPI 2c (`C10`):** Median Waktu Submit -> ACC (Jam Kalender / Elapsed) | Median dari 9 tiket ACC (`3.25`, `3.50`, `3.58`, `3.75`, **`3.83`**, `4.50`, `4.83`, `5.17`, `7.67` jam kalender) | **3,83 jam** | Pembanding | Monitoring |
| **KPI 3 (`C11`):** Rasio `Selesai` dengan Link GDrive Valid | `4` link `https://drive.google.com/...` valid / `4` tiket `Selesai` | **100,00%** | `100%` | Tercapai (Simulasi) |
| **KPI Pendukung (`C12`):** On-Time Completion Rate | `3` tepat waktu (`001`, `002`, `003`) / `4` `Selesai` (`004` selesai H+1) | **75,00%** | Monitoring | Monitoring |
