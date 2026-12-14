/**
 * ============================================================================
 * KONFIGURASI PORTAL DASHBOARD POWER BI
 * Proyek: Desain Proyek Jembatan Gajah Mada Banyuwangi
 * ============================================================================
 * Cara menghubungkan dashboard Power BI secara permanen:
 * 1. Publish file .pbix Anda dari Power BI Desktop ke Power BI Service.
 * 2. Di Power BI Service, buka laporan -> File -> Embed report -> Publish to web (public).
 * 3. Salin tautan "Link you can send in email" (format: https://app.powerbi.com/view?r=...).
 * 4. Tempel tautan tersebut ke POWERBI_EMBED_URL di bawah ini, lalu Commit changes.
 */
window.PORTAL_CONFIG = {
  // 1. Tautan lengkap "Publish to web" dari Power BI Service
  POWERBI_EMBED_URL: "",

  // 2. Judul & subjudul header website
  BADGE_TEXT: "BIM",
  PROJECT_TITLE: "Dashboard BIM · Jembatan Gajah Mada",
  PROJECT_SUBTITLE: "Desain Proyek Jembatan Gajah Mada · Banyuwangi",

  // 3. Tautan repository GitHub (untuk pintasan edit config.js)
  GITHUB_REPO_URL: "https://github.com/Ivanzl887/despro-jembatan-gajah-mada"
};
