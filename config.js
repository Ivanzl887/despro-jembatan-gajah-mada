window.PORTAL_CONFIG = {
  POWERBI_EMBED_URL: "https://app.powerbi.com/view?r=eyJrIjoiNWNjZTRjNGUtM2I0MC00NTU4LWI4Y2UtOTdiMTcyMDY4MDU4IiwidCI6IjA2NWRlODU2LTE3NzAtNGZiZS05N2U0LTdjZTA1MTMxYThhNSIsImMiOjEwfQ%3D%3D",
  PAGE_TITLE: "Dashboard BIM · Jembatan Gajah Mada Banyuwangi",

  // URL Web App Google Apps Script setelah deploy (lihat gas/SETUP_SPREADSHEET.md).
  // Kosongkan jika hanya ingin memakai mode pratinjau + cuaca live + cetak A4.
  // Jangan pernah menaruh password di file ini.
  QC_API_URL: "https://script.google.com/macros/s/AKfycbyf4tZYsWIImKZSwoq-LswFVX2YHq8XavIomLD2Ey6O6oKX_N4dhbEgme3l3HvNxOrR/exec",

  // Koordinat Jembatan Gajah Mada, Sungai Kalisetail, Kec. Genteng, Banyuwangi
  WEATHER_LAT: -8.3650,
  WEATHER_LON: 114.1460,
  WEATHER_LOCATION_LABEL: "Sungai Kalisetail, Kec. Genteng, Banyuwangi",

  // Ambang peringatan default (dapat disesuaikan dengan Subbab 4.2 BAB I RKS)
  WIND_LIMIT_MS: 10.0,
  RAIN_ALERT_MM: 0.2,
  WEATHER_CACHE_MS: 600000
};
