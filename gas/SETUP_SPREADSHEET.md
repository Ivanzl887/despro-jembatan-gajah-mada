# Panduan Setup Google Spreadsheet & Password Peran (Tanpa Menyimpan Password di GitHub)

Panduan ini menghubungkan tab **Quality Control** pada GitHub Pages ke Google Spreadsheet milik Anda dengan verifikasi password aman di sisi server Google Apps Script.

## 1. Buat Google Spreadsheet Baru
1. Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet baru, beri nama misalnya `QC_Jembatan_Gajah_Mada`.
2. Klik menu **Ekstensi > Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu salin seluruh isi file `Code.gs` dari folder ini ke editor Apps Script dan simpan (`Ctrl+S`).

## 2. Buat 10 Tab & Atur Password Kedua Peran
1. Tutup lalu buka ulang (refresh) tab Google Spreadsheet Anda. Menu baru **QC Portal** akan muncul di bilah menu atas.
2. Klik **QC Portal > 1. Buat / Periksa 10 Tab Spreadsheet** (berikan izin akses Apps Script saat diminta pertama kali).
   - 10 tab berikut otomatis terbentuk: `QC_Inspeksi`, `QC_Checklist_Detail`, `Log_Ritase`, `Log_Slump`, `Log_Baut_Pra`, `Log_Baut_Sambungan`, `Log_Tremie`, `Log_PIT_16`, `Log_Konus_Pasir`, dan `QC_Audit_Log`.
3. Klik **QC Portal > 2. Atur Password Peran**:
   - Masukkan password khusus untuk **KONTRAKTOR (QC Engineer)** (minimal 6 karakter).
   - Masukkan password berbeda untuk **KONSULTAN PENGAWAS (Pengawas Lapangan)** (minimal 6 karakter).
   - Kedua password di-hash dengan **SHA-256 + salt acak** dan disimpan hanya di **Apps Script Properties** (tidak pernah tersimpan di sel Spreadsheet maupun di repositori GitHub).
   - Anda dapat mengganti password kapan saja dengan mengulangi langkah ini tanpa perlu menyentuh kode GitHub.

## 3. Deploy sebagai Web App
1. Kembali ke editor Apps Script (**Ekstensi > Apps Script**).
2. Klik **Deploy > New deployment** (Terapkan > Deployment baru).
3. Pilih tipe **Web app** (Aplikasi web):
   - **Execute as (Jalankan sebagai):** `Me` (akun Google pemilik Spreadsheet).
   - **Who has access (Yang memiliki akses):** `Anyone` (Siapa saja, agar browser di GitHub Pages dapat menghubungi endpoint read-only dan endpoint login ber-password).
4. Klik **Deploy**, lalu salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## 4. Tempel URL Web App ke `config.js`
1. Buka `portal-github/config.js` di repositori GitHub Anda.
2. Isi nilai `QC_API_URL` dengan URL Web App tersebut (URL ini aman berada di `config.js` karena operasi tulis tetap dijaga oleh password + token sesi server-side):
   ```js
   QC_API_URL: "https://script.google.com/macros/s/ISI_ID_DEPLOY_ANDA/exec",
   ```
3. Simpan / commit ke cabang utama GitHub Pages.

## Catatan Keamanan
- Jangan pernah menuliskan password Kontraktor atau Konsultan Pengawas di `config.js`, `Code.gs`, `README.md`, atau isu/commit GitHub.
- Pengunjung tanpa login (dosen, penguji, Pengguna Jasa) hanya dapat mengakses mode baca (`GET`) dan cetak A4; seluruh aksi simpan, ubah, pengajuan, verifikasi, dan tutup NCR (`POST`) divalidasi ulang oleh token sesi peran di sisi Google Apps Script.
