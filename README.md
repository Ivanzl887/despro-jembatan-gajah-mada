# Dashboard BIM Power BI — Desain Proyek Jembatan Gajah Mada Banyuwangi

Portal website GitHub Pages untuk menampilkan dashboard interaktif **Power BI** pada proyek **Desain Proyek Jembatan Gajah Mada, Banyuwangi**.

## Tautan Penting
- **Link Website (GitHub Pages):** https://ivanzl887.github.io/despro-jembatan-gajah-mada/
- **Repository GitHub:** https://github.com/Ivanzl887/despro-jembatan-gajah-mada
- **Edit Link Embed Power BI Langsung:** https://github.com/Ivanzl887/despro-jembatan-gajah-mada/edit/main/config.js

## Cara Memasang Link Power BI Nanti
1. Dari **Power BI Desktop**, klik **Publish** ke akun Power BI Service Anda.
2. Buka laporan di [Power BI Service](https://app.powerbi.com), lalu pilih **File → Embed report → Publish to web (public)**.
3. Salin tautan (`https://app.powerbi.com/view?r=...`).
4. Buka file [`config.js`](https://github.com/Ivanzl887/despro-jembatan-gajah-mada/edit/main/config.js) di repository ini, lalu tempel tautan tersebut ke `POWERBI_EMBED_URL`:
   ```js
   POWERBI_EMBED_URL: "https://app.powerbi.com/view?r=...",
   ```
5. Klik **Commit changes**. Dalam ±1 menit, dashboard Power BI akan langsung tampil otomatis di:
   **https://ivanzl887.github.io/despro-jembatan-gajah-mada/**
