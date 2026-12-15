(function () {
  'use strict';

  const cfg = window.PORTAL_CONFIG || {};
  const frame = document.getElementById('pbiFrame');
  const tabBim = document.getElementById('tabBim');
  const tabQc = document.getElementById('tabQc');
  const bimPanel = document.getElementById('bimPanel');
  const qcWorkspace = document.getElementById('qcWorkspace');

  if (cfg.PAGE_TITLE) {
    document.title = cfg.PAGE_TITLE;
  }

  if (frame && cfg.POWERBI_EMBED_URL && cfg.POWERBI_EMBED_URL.startsWith('https://')) {
    if (frame.getAttribute('src') !== cfg.POWERBI_EMBED_URL) {
      frame.src = cfg.POWERBI_EMBED_URL;
    }
  }

  let qcInitialized = false;

  function setActiveTab(tabName, opts) {
    const isQc = tabName === 'qc';
    const options = opts || {};

    if (tabBim && tabQc && bimPanel && qcWorkspace) {
      tabBim.classList.toggle('is-active', !isQc);
      tabBim.setAttribute('aria-selected', String(!isQc));
      tabQc.classList.toggle('is-active', isQc);
      tabQc.setAttribute('aria-selected', String(isQc));

      // Menyembunyikan container iframe dengan CSS agar state Power BI tidak di-reload
      bimPanel.classList.toggle('is-hidden', isQc);
      qcWorkspace.classList.toggle('is-hidden', !isQc);
      document.body.classList.toggle('bim-mode', !isQc);
    }

    if (isQc && !qcInitialized && window.QC_APP && typeof window.QC_APP.init === 'function') {
      qcInitialized = true;
      window.QC_APP.init();
    }

    if (!options.skipHash) {
      const targetHash = isQc ? '#qc' : '#bim';
      if (window.location.hash !== targetHash && !(isQc && window.location.hash.startsWith('#qc/'))) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  }

  function resolveTabFromHash() {
    const h = String(window.location.hash || '').toLowerCase();
    return h === '#qc' || h.startsWith('#qc/') ? 'qc' : 'bim';
  }

  if (tabBim) {
    tabBim.addEventListener('click', function () {
      setActiveTab('bim');
    });
  }
  if (tabQc) {
    tabQc.addEventListener('click', function () {
      setActiveTab('qc');
    });
  }

  // Dukungan navigasi keyboard Panah Kiri/Kanan pada tablist
  [tabBim, tabQc].forEach(function (el) {
    if (!el) return;
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const next = el === tabBim ? tabQc : tabBim;
        if (next) {
          next.focus();
          setActiveTab(next.getAttribute('data-tab'));
        }
      }
    });
  });

  window.addEventListener('hashchange', function () {
    setActiveTab(resolveTabFromHash(), { skipHash: true });
  });

  window.PORTAL_APP = {
    setActiveTab: setActiveTab
  };

  if (window.QC_APP && typeof window.QC_APP.initShell === 'function') {
    window.QC_APP.initShell();
  }

  setActiveTab(resolveTabFromHash(), { skipHash: true });
})();
