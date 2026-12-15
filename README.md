# Dashboard BIM & Quality Control - Desain Proyek Jembatan Gajah Mada Banyuwangi

Halaman GitHub Pages statis yang menggabungkan dua tab utama tanpa mengubah file Power BI:
1. **01 Model BIM:** Menampilkan langsung dashboard **Power BI** proyek **Pembangunan Jembatan Gajah Mada, Banyuwangi** (tidak di-reload saat berpindah tab).
2. **02 Quality Control:** Menampilkan 10 form daftar simak inspeksi pengendalian mutu (166 butir + 6 sub-tabel pengujian/log lapangan), data cuaca live **Open-Meteo** (hujan, kecepatan & hembusan angin dalam `m/detik`, suhu, kelembapan, prakiraan 24 jam), cetak A4 rangkap dua, serta penyimpanan langsung ke **Google Spreadsheet** melalui **Google Apps Script**.

## Tautan
- **Link Portal (GitHub Pages):** https://ivanzl887.github.io/despro-jembatan-gajah-mada/
- **Repository GitHub:** https://github.com/Ivanzl887/despro-jembatan-gajah-mada

## Hak Akses & Keamanan Password
- **Pengunjung tanpa login (Dosen, Penguji, Pengguna Jasa):** Akses penuh dalam mode **baca saja (read-only)** termasuk pemantauan cuaca live, ringkasan KPI/NCR, riwayat inspeksi, dan cetak A4.
- **KONTRAKTOR (QC Engineer) & KONSULTAN PENGAWAS (Pengawas Lapangan):** Login menggunakan password peran yang diverifikasi di sisi server Google Apps Script (`PropertiesService` dengan hash SHA-256 + salt).
- **PENTING:** Tidak ada password yang disimpan di repositori GitHub ini. Ikuti panduan [gas/SETUP_SPREADSHEET.md](gas/SETUP_SPREADSHEET.md) untuk membuat 10 tab Spreadsheet, mengatur password peran langsung lewat menu Google Sheets, dan menempelkan URL Web App ke `config.js`.

## Mengganti Link Power BI atau Koordinat Cuaca
Perbarui nilai pada `config.js`:
- `POWERBI_EMBED_URL` (dan atribut `src` pada `index.html`) jika link *Publish to web* Power BI berubah.
- `QC_API_URL` setelah deploy Web App Google Apps Script.
- `WEATHER_LAT`, `WEATHER_LON`, `WIND_LIMIT_MS`, dan `RAIN_ALERT_MM` untuk penyesuaian titik lokasi dan ambang peringatan lapangan.
