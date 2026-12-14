/* ============================================================================
 * PORTAL DASHBOARD POWER BI — DESAIN PROYEK JEMBATAN GAJAH MADA BANYUWANGI
 * ============================================================================ */

const CFG = window.PORTAL_CONFIG || {};
const STORAGE_KEY = "despro_jembatan_gajah_mada_pbi_url";

let toastTimer = null;
let loadTimer = null;

function extractEmbedUrl(rawInput) {
  const value = String(rawInput || "").trim();
  if (!value) return "";

  // Jika pengguna menempel langsung tag <iframe ... src="..."> dari Power BI
  const iframeSrcMatch = value.match(/src\s*=\s*["']([^"']+)["']/i);
  const candidate = iframeSrcMatch ? iframeSrcMatch[1].trim() : value;
  return candidate;
}

function isValidHttpsUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getConfigUrl() {
  return extractEmbedUrl(CFG.POWERBI_EMBED_URL || "");
}

function getLocalUrl() {
  try {
    return extractEmbedUrl(localStorage.getItem(STORAGE_KEY) || "");
  } catch {
    return "";
  }
}

function getActiveUrlInfo() {
  const fromConfig = getConfigUrl();
  if (fromConfig && isValidHttpsUrl(fromConfig)) {
    return { url: fromConfig, source: "config" };
  }

  const fromLocal = getLocalUrl();
  if (fromLocal && isValidHttpsUrl(fromLocal)) {
    return { url: fromLocal, source: "local" };
  }

  return { url: "", source: "none" };
}

function buildConfigSnippet(pbiUrl) {
  const repoUrl = CFG.GITHUB_REPO_URL || "https://github.com/Ivanzl887/despro-jembatan-gajah-mada";
  return [
    "window.PORTAL_CONFIG = {",
    `  POWERBI_EMBED_URL: ${JSON.stringify(pbiUrl || "")},`,
    `  BADGE_TEXT: ${JSON.stringify(CFG.BADGE_TEXT || "BIM")},`,
    `  PROJECT_TITLE: ${JSON.stringify(CFG.PROJECT_TITLE || "Dashboard BIM · Jembatan Gajah Mada")},`,
    `  PROJECT_SUBTITLE: ${JSON.stringify(CFG.PROJECT_SUBTITLE || "Desain Proyek Jembatan Gajah Mada · Banyuwangi")},`,
    `  GITHUB_REPO_URL: ${JSON.stringify(repoUrl)}`,
    "};"
  ].join("\n");
}

function showToast(message, type = "") {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.className = "toast show" + (type ? ` ${type}` : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 3200);
}

function renderEmbed() {
  const { url, source } = getActiveUrlInfo();

  const iframeWrap = document.getElementById("iframeWrap");
  const iframe = document.getElementById("pbiFrame");
  const loadingOverlay = document.getElementById("loadingOverlay");
  const setupBox = document.getElementById("embedSetupBox");
  const previewBanner = document.getElementById("previewBanner");
  const statusChip = document.getElementById("statusChip");
  const btnReload = document.getElementById("btnReload");
  const btnOpenTab = document.getElementById("btnOpenTab");
  const btnFullscreen = document.getElementById("btnFullscreen");

  if (url) {
    setupBox.style.display = "none";
    iframeWrap.style.display = "block";
    loadingOverlay.classList.remove("hidden");

    if (iframe.src !== url) {
      iframe.src = url;
    }

    clearTimeout(loadTimer);
    loadTimer = setTimeout(() => {
      loadingOverlay.classList.add("hidden");
    }, 3500);

    btnReload.style.display = "inline-flex";
    btnOpenTab.style.display = "inline-flex";
    btnOpenTab.href = url;
    btnFullscreen.style.display = "inline-flex";

    if (source === "config") {
      previewBanner.style.display = "none";
      statusChip.textContent = "Power BI Aktif";
      statusChip.className = "status-chip live";
    } else {
      previewBanner.style.display = "flex";
      statusChip.textContent = "Mode Pratinjau Lokal";
      statusChip.className = "status-chip preview";
    }
  } else {
    iframeWrap.style.display = "none";
    iframe.removeAttribute("src");
    setupBox.style.display = "flex";
    previewBanner.style.display = "none";
    btnReload.style.display = "none";
    btnOpenTab.style.display = "none";
    btnFullscreen.style.display = "none";

    statusChip.textContent = "Menunggu Link Power BI";
    statusChip.className = "status-chip pending";
  }
}

window.applyQuickPbiUrl = function () {
  const input = document.getElementById("quickPbiUrl");
  const errEl = document.getElementById("quickErr");
  const url = extractEmbedUrl(input.value);

  if (!url) {
    errEl.textContent = "Tempel tautan Power BI Publish to web terlebih dahulu.";
    return;
  }

  if (!isValidHttpsUrl(url)) {
    errEl.textContent = "Tautan tidak valid. Pastikan diawali dengan https:// (mis. https://app.powerbi.com/view?r=...).";
    return;
  }

  errEl.textContent = "";
  localStorage.setItem(STORAGE_KEY, url);
  renderEmbed();
  showToast("Pratinjau dashboard Power BI ditampilkan.", "ok");
};

window.clearLocalPreview = function () {
  localStorage.removeItem(STORAGE_KEY);
  const input = document.getElementById("quickPbiUrl");
  if (input) input.value = "";
  renderEmbed();
  showToast("Pratinjau lokal dibersihkan.", "ok");
};

window.reloadEmbed = function () {
  const iframe = document.getElementById("pbiFrame");
  const loadingOverlay = document.getElementById("loadingOverlay");
  const { url } = getActiveUrlInfo();
  if (!url) return;

  loadingOverlay.classList.remove("hidden");
  iframe.src = "";
  setTimeout(() => {
    iframe.src = url;
  }, 50);
  showToast("Memuat ulang dashboard Power BI...");
};

window.toggleFullscreen = function () {
  const container = document.getElementById("embedContainer");
  if (!document.fullscreenElement) {
    if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {
        showToast("Browser membatasi mode layar penuh.", "err");
      });
    }
  } else if (document.exitFullscreen) {
    document.exitFullscreen();
  }
};

function updateConfigPreviewBox() {
  const input = document.getElementById("setPbiUrl");
  const preview = document.getElementById("configPreview");
  if (!input || !preview) return;
  const extracted = extractEmbedUrl(input.value);
  preview.textContent = buildConfigSnippet(extracted);
}

window.openSettingsModal = function () {
  const { url } = getActiveUrlInfo();
  const input = document.getElementById("setPbiUrl");
  input.value = url;
  updateConfigPreviewBox();
  document.getElementById("modalSettings").classList.add("open");
};

window.closeSettingsModal = function () {
  document.getElementById("modalSettings").classList.remove("open");
};

window.saveSettings = function () {
  const input = document.getElementById("setPbiUrl");
  const url = extractEmbedUrl(input.value);

  if (url && !isValidHttpsUrl(url)) {
    showToast("Link Power BI harus diawali https://", "err");
    return;
  }

  if (url) {
    localStorage.setItem(STORAGE_KEY, url);
    showToast("Tautan diterapkan untuk pratinjau lokal.", "ok");
  } else {
    localStorage.removeItem(STORAGE_KEY);
    showToast("Tautan pratinjau lokal dihapus.", "ok");
  }

  closeSettingsModal();
  renderEmbed();
};

window.copyConfigSnippet = async function () {
  const input = document.getElementById("setPbiUrl");
  const snippet = buildConfigSnippet(extractEmbedUrl(input.value));
  try {
    await navigator.clipboard.writeText(snippet);
    showToast("Kode config.js disalin! Tempel ke config.js di GitHub.", "ok");
  } catch {
    prompt("Salin kode config.js berikut:", snippet);
  }
};

// ==================== INIT ====================
(function init() {
  if (CFG.BADGE_TEXT) document.getElementById("hdrBadge").textContent = CFG.BADGE_TEXT;
  if (CFG.PROJECT_TITLE) {
    document.getElementById("hdrTitle").textContent = CFG.PROJECT_TITLE;
    document.title = `${CFG.PROJECT_TITLE} — ${CFG.PROJECT_SUBTITLE || "Power BI"}`;
  }
  if (CFG.PROJECT_SUBTITLE) document.getElementById("hdrSub").textContent = CFG.PROJECT_SUBTITLE;

  const repoUrl = (CFG.GITHUB_REPO_URL || "https://github.com/Ivanzl887/despro-jembatan-gajah-mada").replace(/\/+$/, "");
  const editConfigUrl = `${repoUrl}/edit/main/config.js`;
  ["bannerEditGithub", "setupEditGithub", "modalEditGithub"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = editConfigUrl;
  });
  const repoLinkEl = document.getElementById("setupRepoLink");
  if (repoLinkEl) repoLinkEl.href = repoUrl;

  const iframe = document.getElementById("pbiFrame");
  const loadingOverlay = document.getElementById("loadingOverlay");
  iframe.addEventListener("load", () => {
    clearTimeout(loadTimer);
    loadingOverlay.classList.add("hidden");
  });

  const setInput = document.getElementById("setPbiUrl");
  if (setInput) {
    setInput.addEventListener("input", updateConfigPreviewBox);
  }

  const quickInput = document.getElementById("quickPbiUrl");
  if (quickInput) {
    quickInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") applyQuickPbiUrl();
    });
  }

  const modal = document.getElementById("modalSettings");
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeSettingsModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeSettingsModal();
    }
  });

  renderEmbed();
})();
