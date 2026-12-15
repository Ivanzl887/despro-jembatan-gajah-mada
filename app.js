(function () {
  const cfg = window.PORTAL_CONFIG || {};
  const frame = document.getElementById("pbiFrame");

  if (cfg.PAGE_TITLE) {
    document.title = cfg.PAGE_TITLE;
  }

  if (frame && cfg.POWERBI_EMBED_URL && cfg.POWERBI_EMBED_URL.startsWith("https://")) {
    if (frame.getAttribute("src") !== cfg.POWERBI_EMBED_URL) {
      frame.src = cfg.POWERBI_EMBED_URL;
    }
  }
})();
