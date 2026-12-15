(function () {
  'use strict';

  const cfg = window.PORTAL_CONFIG || {};
  const SCHEMA = window.QC_SCHEMA;
  const CALC = window.QC_CALC;
  const WEATHER = window.QC_WEATHER;
  const API = window.QC_API;

  const state = {
    shellInitialized: false,
    initialized: false,
    session: null,
    configured: false,
    weather: null,
    weatherLoading: false,
    weatherError: '',
    forecastOpen: false,
    summaryLoading: false,
    summaryItems: [],
    kpi: { totalForm: 10, totalButir: 166, inspeksiAktif: 0, menungguPengawas: 0, ncrTerbuka: 0 },
    filterBidang: 'ALL',
    showCancelled: false,
    recapOpen: false,
    recapFilterBidang: 'ALL',
    recapFilterStatus: 'ALL',
    activeFormId: 'QC-MK-01',
    activeRecord: null,
    activeAuditLogs: [],
    detailLoading: false,
    saving: false,
    dirty: false,
    lastFocusedBeforeModal: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function nowTimeHm() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatDateTimeShort(iso) {
    if (!iso) return '-';
    return String(iso).replace('T', ' ').slice(0, 16);
  }

  function createEmptyRecord(formId, overrides) {
    const formDef = SCHEMA.getFormById(formId) || SCHEMA.FORMS[0];
    const meta = {};
    formDef.metadataFields.forEach(function (f) {
      if (f.type === 'checkboxes') {
        meta[f.key] = [];
      } else {
        meta[f.key] = f.defaultValue || '';
      }
    });

    const subtables = {};
    formDef.subtables.forEach(function (st) {
      if (st.fixedRows && Array.isArray(st.defaultRows)) {
        subtables[st.key] = st.defaultRows.map(function (r) { return Object.assign({}, r); });
      } else {
        subtables[st.key] = [];
      }
    });

    const rec = {
      id: '',
      isTemplatePreview: true,
      tanggal: todayIso(),
      jam: nowTimeHm(),
      mingguKal: '',
      noForm: formDef.noForm,
      bidang: formDef.bidang,
      noAktivitas: '',
      lokasi: '',
      metadata: meta,
      cuacaSnapshot: null,
      statusAlur: 'Draft Kontraktor',
      holdPointDiajukan: 'Tidak',
      refInspeksiId: '',
      refNcr: '',
      hasil: '',
      noNcr: '',
      statusNcr: '',
      catatanKontraktor: '',
      catatanPengawas: '',
      kontraktorNama: '',
      kontraktorWaktu: '',
      pengawasNama: '',
      pengawasWaktu: '',
      version: 0,
      checklist: {},
      subtables: subtables
    };

    if (overrides) {
      Object.assign(rec, overrides);
      if (overrides.metadata) {
        rec.metadata = Object.assign({}, meta, overrides.metadata);
      }
    }
    return rec;
  }

  function showBanner(type, message) {
    const box = el('qcBanner');
    if (!box) return;
    if (!message) {
      box.classList.add('is-hidden');
      box.textContent = '';
      return;
    }
    box.className = 'qc-banner no-print is-' + (type || 'info');
    box.textContent = message;
  }

  function canKontraktorEdit() {
    if (!state.configured || !state.session || state.session.role !== 'KONTRAKTOR') return false;
    if (!state.activeRecord) return false;
    if (state.activeRecord.isTemplatePreview) return false;
    return state.activeRecord.statusAlur === 'Draft Kontraktor';
  }

  function canPengawasEdit() {
    if (!state.configured || !state.session || state.session.role !== 'KONSULTAN_PENGAWAS') return false;
    if (!state.activeRecord || state.activeRecord.isTemplatePreview) return false;
    return state.activeRecord.statusAlur === 'Menunggu Pengawas';
  }

  function renderAuthBar() {
    const statusEl = el('authStatusText');
    const btnLogin = el('btnOpenLogin');
    const btnLogout = el('btnLogout');
    const btnNew = el('btnNewInspection');

    if (state.session) {
      const roleShort = state.session.role === 'KONTRAKTOR' ? 'Kontraktor' : 'Pengawas';
      statusEl.textContent = roleShort + ' · ' + state.session.nama;
      statusEl.className = 'auth-status ' + (state.session.role === 'KONTRAKTOR' ? 'is-kontraktor' : 'is-pengawas');
      btnLogin.classList.add('is-hidden');
      btnLogout.classList.remove('is-hidden');
    } else {
      statusEl.textContent = 'Mode Baca (Tamu)';
      statusEl.className = 'auth-status';
      btnLogin.classList.remove('is-hidden');
      btnLogout.classList.add('is-hidden');
      if (state.configured) {
        btnLogin.textContent = 'Masuk';
        btnLogin.title = 'Masuk sebagai Kontraktor atau Konsultan Pengawas';
      } else {
        btnLogin.textContent = 'Masuk (Perlu Setup)';
        btnLogin.title = 'Hubungkan QC_API_URL di config.js terlebih dahulu (lihat gas/SETUP_SPREADSHEET.md)';
      }
    }

    if (btnNew) {
      const showNew = state.configured && state.session && state.session.role === 'KONTRAKTOR';
      btnNew.classList.toggle('is-hidden', !showNew);
    }
    updateApplyWeatherButton();
  }

  function updateApplyWeatherButton() {
    const btn = el('btnApplyWeather');
    if (!btn) return;
    const formDef = SCHEMA.getFormById(state.activeFormId);
    const eligibleForm = Boolean(formDef && (formDef.hasWeather || formDef.hasWind));
    const enabled = Boolean(state.weather && eligibleForm && canKontraktorEdit() && !state.recapOpen);
    btn.disabled = !enabled;
    if (!eligibleForm) {
      btn.title = 'Form ini tidak memiliki kolom cuaca atau angin';
    } else if (!canKontraktorEdit()) {
      btn.title = 'Masuk sebagai Kontraktor dan buka draft untuk mengisi cuaca otomatis';
    } else {
      btn.title = 'Salin kondisi cuaca & kecepatan angin live ke form aktif';
    }
  }

  /* ===== WEATHER ===== */
  async function loadWeather(forceRefresh) {
    state.weatherLoading = true;
    state.weatherError = '';
    renderWeather();
    try {
      state.weather = await WEATHER.fetchLiveWeather(cfg, { forceRefresh: Boolean(forceRefresh) });
    } catch (err) {
      state.weatherError = String((err && err.message) || 'Gagal memuat cuaca.');
    } finally {
      state.weatherLoading = false;
      renderWeather();
      updateApplyWeatherButton();
    }
  }

  function renderWeather() {
    const strip = el('weatherStrip');
    const locMeta = el('weatherLocationMeta');
    const fcPanel = el('weatherForecastPanel');
    if (!strip) return;

    if (locMeta) {
      locMeta.textContent = 'OPEN-METEO · ' + String(cfg.WEATHER_LOCATION_LABEL || 'Genteng, Banyuwangi').toUpperCase();
    }

    if (state.weatherLoading && !state.weather) {
      strip.innerHTML = '<div class="weather-cell" style="grid-column:1/-1;"><p class="muted-note">Memuat data cuaca lapangan dari Open-Meteo...</p></div>';
      return;
    }

    if (state.weatherError && !state.weather) {
      strip.innerHTML = '<div class="weather-cell" style="grid-column:1/-1;"><p class="advisory-warn">' + esc(state.weatherError) + ' (Field cuaca pada form tetap dapat diisi manual.)</p></div>';
      return;
    }

    const w = state.weather;
    if (!w) return;
    const c = w.current;
    const a = w.advisories;

    strip.innerHTML = '' +
      '<div class="weather-cell">' +
        '<div class="weather-label">KONDISI LANGIT</div>' +
        '<div class="weather-val">' + esc(c.formCuaca) + '</div>' +
        '<div class="weather-sub">' + esc(c.kondisiLabel) + ' · ' + esc(formatDateTimeShort(w.fetchedAt)) + '</div>' +
      '</div>' +
      '<div class="weather-cell">' +
        '<div class="weather-label">CURAH HUJAN</div>' +
        '<div class="weather-val">' + esc(c.rainMm !== null ? c.rainMm + ' mm/jam' : '-') + '</div>' +
        '<div class="weather-sub">Peluang 1 jam: ' + esc(c.rainProbPct !== null ? c.rainProbPct + '%' : '-') + '</div>' +
      '</div>' +
      '<div class="weather-cell">' +
        '<div class="weather-label">KECEPATAN ANGIN (10M)</div>' +
        '<div class="weather-val">' + esc(c.windMs !== null ? c.windMs + ' m/dtk' : '-') + '</div>' +
        '<div class="weather-sub">Hembusan: ' + esc(c.gustMs !== null ? c.gustMs + ' m/dtk' : '-') + ' · Arah ' + esc(c.windDirLabel) + '</div>' +
      '</div>' +
      '<div class="weather-cell">' +
        '<div class="weather-label">SUHU &amp; KELEMBAPAN</div>' +
        '<div class="weather-val">' + esc(c.tempC !== null ? c.tempC + ' °C' : '-') + '</div>' +
        '<div class="weather-sub">RH ' + esc(c.humidityPct !== null ? c.humidityPct + '%' : '-') + '</div>' +
      '</div>' +
      '<div class="weather-cell">' +
        '<div class="weather-label">KELAYAKAN KERJA (ACUAN DEFAULT)</div>' +
        '<div class="weather-sub ' + (a.craneOk ? 'advisory-ok' : 'advisory-warn') + '">Crane: ' + esc(a.craneLabel) + '</div>' +
        '<div class="weather-sub ' + (a.concreteOk ? 'advisory-ok' : 'advisory-warn') + '">Cor: ' + esc(a.concreteLabel) + '</div>' +
        '<div class="weather-sub">Ambang di config.js (sesuaikan Subbab 4.2 BAB I RKS)</div>' +
      '</div>';

    if (fcPanel) {
      if (!w.forecast3h || w.forecast3h.length === 0) {
        fcPanel.innerHTML = '<div class="forecast-slot">Prakiraan per 3 jam belum tersedia.</div>';
      } else {
        fcPanel.innerHTML = w.forecast3h.map(function (slot) {
          return '<div class="forecast-slot">' +
            '<div class="forecast-time">' + esc(slot.tanggalLabel + ' ' + slot.jamLabel) + '</div>' +
            '<div>' + esc(slot.formCuaca) + ' (' + esc(slot.tempC !== null ? slot.tempC + '°C' : '-') + ')</div>' +
            '<div class="mono-meta">Hujan: ' + esc(slot.rainMm !== null ? slot.rainMm : 0) + ' mm (' + esc(slot.rainProbPct !== null ? slot.rainProbPct : '-') + '%)</div>' +
            '<div class="mono-meta">Angin: ' + esc(slot.windMs !== null ? slot.windMs : '-') + ' m/dtk</div>' +
          '</div>';
        }).join('');
      }
      fcPanel.classList.toggle('is-hidden', !state.forecastOpen);
    }
  }

  function applyWeatherToActiveForm() {
    if (!state.weather || !canKontraktorEdit()) return;
    const formDef = SCHEMA.getFormById(state.activeFormId);
    if (!formDef) return;
    const patch = WEATHER.extractWeatherForForm(state.weather, formDef.noForm);
    if (!patch) return;

    if (formDef.hasWeather) {
      state.activeRecord.metadata.cuaca = patch.cuaca;
    }
    if (formDef.hasWind) {
      state.activeRecord.metadata.anginMs = patch.anginMs;
    }
    state.activeRecord.cuacaSnapshot = patch.snapshot;
    state.dirty = true;
    renderFormSheet();
    showBanner('success', 'Data cuaca live (' + patch.cuaca + ', angin ' + patch.anginMs + ' m/detik) diisikan ke form aktif. Klik Simpan untuk merekam ke Spreadsheet.');
  }

  /* ===== SUMMARY & KPI ===== */
  async function loadSummary() {
    const syncMeta = el('syncStatusMeta');
    if (!state.configured) {
      state.summaryItems = [];
      state.kpi = { totalForm: 10, totalButir: 166, inspeksiAktif: 0, menungguPengawas: 0, ncrTerbuka: 0 };
      if (syncMeta) syncMeta.textContent = 'MODE PRATINJAU (SPREADSHEET BELUM TERHUBUNG)';
      showBanner('info', 'Penyimpanan Google Spreadsheet belum dihubungkan (QC_API_URL pada config.js masih kosong). Mode aktif: Pratinjau 10 Form, Cuaca Live, dan Cetak A4. Ikuti gas/SETUP_SPREADSHEET.md untuk mengaktifkan simpan data & login.');
      renderKpis();
      renderSidebar();
      if (state.recapOpen) renderRecapView();
      return;
    }

    state.summaryLoading = true;
    if (syncMeta) syncMeta.textContent = 'MEMUAT SPREADSHEET...';
    try {
      const res = await API.fetchSummary(cfg);
      state.summaryItems = Array.isArray(res.items) ? res.items : [];
      state.kpi = res.kpi || state.kpi;
      if (syncMeta) syncMeta.textContent = 'TERSINKRON · ' + nowTimeHm();
    } catch (err) {
      if (syncMeta) syncMeta.textContent = 'GAGAL MEMUAT SPREADSHEET';
      showBanner('error', 'Gagal memuat ringkasan dari Spreadsheet: ' + String((err && err.message) || err));
    } finally {
      state.summaryLoading = false;
      renderKpis();
      renderSidebar();
      if (state.recapOpen) renderRecapView();
    }
  }

  function updateExportCsvButton() {
    const btn = el('btnExportCsv');
    if (!btn) return;
    const count = state.summaryItems.filter(function (it) {
      return state.showCancelled || it.statusAlur !== 'Dibatalkan';
    }).length;
    btn.textContent = 'Unduh CSV (' + count + ')';
    btn.disabled = count === 0;
    btn.title = count === 0
      ? 'Belum ada data inspeksi tersimpan untuk diekspor'
      : 'Unduh ' + count + ' baris rekap inspeksi ke file CSV';
  }

  function renderKpis() {
    el('kpiMasterForm').textContent = state.kpi.totalForm + ' Form';
    el('kpiTotalInspeksi').textContent = String(state.kpi.inspeksiAktif);
    el('kpiTotalSub').textContent = state.kpi.inspeksiAktif > 0 ? 'Aktif di Google Spreadsheet' : 'Belum ada data';
    el('kpiMenunggu').textContent = String(state.kpi.menungguPengawas);
    const ncrEl = el('kpiNcrTerbuka');
    ncrEl.textContent = String(state.kpi.ncrTerbuka);
    ncrEl.classList.toggle('is-alert', state.kpi.ncrTerbuka > 0);
    updateExportCsvButton();
  }

  /* ===== SIDEBAR & HISTORY ===== */
  function getStatusTagHtml(item) {
    if (!item || item.isTemplatePreview) {
      return '<span class="status-tag is-muted">Template Kosong</span>';
    }
    if (item.statusAlur === 'Dibatalkan') {
      return '<span class="status-tag is-muted">Dibatalkan</span>';
    }
    if (item.statusAlur === 'Draft Kontraktor') {
      return '<span class="status-tag">Draft Kontraktor</span>';
    }
    if (item.statusAlur === 'Menunggu Pengawas') {
      return '<span class="status-tag is-blue">Menunggu Pengawas</span>';
    }
    if (item.hasil === 'Ditolak') {
      return '<span class="status-tag is-critical">Ditolak · ' + esc(item.noNcr || 'NCR') + ' (' + esc(item.statusNcr || 'Terbuka') + ')</span>';
    }
    if (item.hasil === 'Diterima dengan catatan') {
      return '<span class="status-tag is-blue">Diterima dgn Catatan</span>';
    }
    return '<span class="status-tag is-blue">Diterima</span>';
  }

  function renderSidebar() {
    const filteredForms = SCHEMA.FORMS.filter(function (f) {
      return state.filterBidang === 'ALL' || f.bidang === state.filterBidang;
    });

    const countByForm = {};
    state.summaryItems.forEach(function (it) {
      if (it.statusAlur === 'Dibatalkan') return;
      countByForm[it.noForm] = (countByForm[it.noForm] || 0) + 1;
    });

    const listEl = el('formList');
    const mobSel = el('mobileFormSelect');

    if (listEl) {
      listEl.innerHTML = filteredForms.map(function (f) {
        const isActive = f.noForm === state.activeFormId && !state.recapOpen;
        const butirCount = f.groups.reduce(function (s, g) { return s + g.items.length; }, 0);
        const recCount = countByForm[f.noForm] || 0;
        return '<li>' +
          '<button type="button" class="form-list-btn ' + (isActive ? 'is-active' : '') + '" data-form-id="' + esc(f.noForm) + '">' +
            '<div class="form-list-top">' +
              '<span class="form-code">' + esc(f.noForm) + '</span>' +
              '<span class="form-meta-count">' + butirCount + ' butir · ' + recCount + ' log</span>' +
            '</div>' +
            '<div class="form-list-title">' + esc(f.judul) + '</div>' +
          '</button>' +
        '</li>';
      }).join('');
    }

    if (mobSel) {
      mobSel.innerHTML = filteredForms.map(function (f) {
        const sel = f.noForm === state.activeFormId ? ' selected' : '';
        return '<option value="' + esc(f.noForm) + '"' + sel + '>' + esc(f.noForm + ' - ' + f.judul) + '</option>';
      }).join('');
    }

    renderHistoryList();
  }

  function renderHistoryList() {
    const titleEl = el('historyTitle');
    const histEl = el('historyList');
    if (titleEl) titleEl.textContent = 'Riwayat ' + state.activeFormId;
    if (!histEl) return;

    const matching = state.summaryItems.filter(function (it) {
      if (it.noForm !== state.activeFormId) return false;
      if (!state.showCancelled && it.statusAlur === 'Dibatalkan') return false;
      return true;
    });

    if (state.summaryLoading) {
      histEl.innerHTML = '<p class="muted-note">Memuat riwayat inspeksi...</p>';
      return;
    }

    if (matching.length === 0) {
      const msg = state.configured
        ? 'Belum ada inspeksi tersimpan untuk ' + state.activeFormId + '. Menampilkan template kosong untuk acuan RKS / cetak A4.'
        : 'Spreadsheet belum dihubungkan. Menampilkan template kosong ' + state.activeFormId + ' untuk acuan RKS / cetak A4.';
      histEl.innerHTML = '<p class="muted-note">' + esc(msg) + '</p>';
      return;
    }

    const activeId = state.activeRecord ? state.activeRecord.id : '';
    let html = '<button type="button" class="history-item-btn ' + (!activeId && !state.recapOpen ? 'is-active' : '') + '" data-open-template="1">' +
      '<div class="history-row-top"><span>TEMPLATE KOSONG</span><span>Cetak A4</span></div>' +
      '<div class="history-row-sub">Buka form standar kosong sebagai acuan RKS</div>' +
    '</button>';

    html += matching.map(function (it) {
      const isCur = activeId === it.id && !state.recapOpen;
      return '<button type="button" class="history-item-btn ' + (isCur ? 'is-active' : '') + '" data-inspection-id="' + esc(it.id) + '">' +
        '<div class="history-row-top"><span>' + esc(it.id) + '</span><span>' + esc(it.tanggal) + '</span></div>' +
        '<div class="history-row-sub">' + esc(it.lokasi || '(Lokasi belum diisi)') + '</div>' +
        '<div style="margin-top:4px;">' + getStatusTagHtml(it) + '</div>' +
      '</button>';
    }).join('');

    histEl.innerHTML = html;
  }

  async function selectForm(formId) {
    const formDef = SCHEMA.getFormById(formId);
    if (!formDef) return;
    state.activeFormId = formDef.noForm;
    state.recapOpen = false;
    state.activeRecord = createEmptyRecord(formDef.noForm);
    state.activeAuditLogs = [];
    state.dirty = false;
    updateRecapToggleUi();
    renderSidebar();
    renderFormSheet();
    updateApplyWeatherButton();
  }

  async function openInspectionById(id) {
    if (!state.configured || !id) return;
    state.recapOpen = false;
    state.detailLoading = true;
    updateRecapToggleUi();
    renderFormSheet();
    try {
      const res = await API.fetchDetail(id, cfg);
      const formDef = SCHEMA.getFormById(res.inspection.noForm);
      const base = createEmptyRecord(res.inspection.noForm, res.inspection);
      base.isTemplatePreview = false;
      base.checklist = res.checklist || {};
      if (res.subtables) {
        Object.keys(res.subtables).forEach(function (k) {
          base.subtables[k] = res.subtables[k];
        });
      }
      if (formDef && formDef.noForm === 'QC-GEO-02' && (!base.subtables.Log_PIT_16 || base.subtables.Log_PIT_16.length === 0)) {
        base.subtables.Log_PIT_16 = SCHEMA.PIT_DEFAULT_ROWS.map(function (r) { return Object.assign({}, r); });
      }
      state.activeFormId = base.noForm;
      state.activeRecord = base;
      state.activeAuditLogs = res.auditLogs || [];
      state.dirty = false;
      showBanner('', '');
    } catch (err) {
      showBanner('error', 'Gagal memuat detail inspeksi: ' + String((err && err.message) || err));
    } finally {
      state.detailLoading = false;
      renderSidebar();
      renderFormSheet();
      updateApplyWeatherButton();
    }
  }

  function startNewInspection(overrides) {
    if (!state.configured || !state.session || state.session.role !== 'KONTRAKTOR') return;
    state.recapOpen = false;
    const rec = createEmptyRecord(state.activeFormId, Object.assign({
      isTemplatePreview: false,
      kontraktorNama: state.session.nama
    }, overrides || {}));
    state.activeRecord = rec;
    state.activeAuditLogs = [];
    state.dirty = true;
    updateRecapToggleUi();
    renderSidebar();
    renderFormSheet();
    updateApplyWeatherButton();
    showBanner('info', 'Draft inspeksi baru untuk ' + state.activeFormId + ' siap diisi. Klik Simpan Draft atau Ajukan ke Pengawas setelah selesai.');
  }

  function guardUnsavedChanges(proceedFn) {
    if (!state.dirty || !canKontraktorEdit()) {
      proceedFn();
      return;
    }
    openDialog(
      'Perubahan Belum Disimpan',
      '<p>Anda memiliki perubahan yang belum disimpan pada lembar <strong>' + esc(state.activeFormId) + '</strong>. Lanjutkan dan buang perubahan yang belum disimpan?</p>',
      [
        { label: 'Kembali ke Form', cls: 'btn-outline', onClick: closeDialog },
        {
          label: 'Buang & Lanjutkan',
          cls: 'btn-danger',
          onClick: function () {
            state.dirty = false;
            closeDialog();
            proceedFn();
          }
        }
      ]
    );
  }

  /* ===== FORM SHEET RENDERER ===== */
  function renderFormSheet(restoreFocusSelector) {
    const container = el('formSheetView');
    const recapEl = el('recapView');
    if (!container) return;

    if (state.recapOpen) {
      container.classList.add('is-hidden');
      if (recapEl) recapEl.classList.remove('is-hidden');
      renderRecapView();
      return;
    }

    container.classList.remove('is-hidden');
    if (recapEl) recapEl.classList.add('is-hidden');

    if (state.detailLoading) {
      container.innerHTML = '<div class="pdf-kop" style="padding:20px;"><p class="muted-note">Memuat lembar inspeksi dari Google Spreadsheet...</p></div>';
      return;
    }

    const formDef = SCHEMA.getFormById(state.activeFormId);
    if (!formDef) return;
    if (!state.activeRecord || state.activeRecord.noForm !== formDef.noForm) {
      state.activeRecord = createEmptyRecord(formDef.noForm);
    }

    const rec = state.activeRecord;
    const kEdit = canKontraktorEdit();
    const pEdit = canPengawasEdit();
    const warnings = rec.isTemplatePreview ? [] : CALC.evaluateInspectionWarnings(formDef, rec);

    let html = '';

    // 1. KOP FORM PDF-FAITHFUL
    html += '<div class="pdf-kop">' +
      '<div class="pdf-kop-banner">' +
        '<strong>' + esc(SCHEMA.PROJECT_HEADER.proyek) + '</strong>' +
        '<span>' + esc(SCHEMA.PROJECT_HEADER.subjudul) + '</span>' +
      '</div>' +
      '<div class="pdf-kop-parties">' +
        '<div class="pdf-kop-party"><strong>PENGGUNA JASA</strong><span>Dinas PU / PPK Proyek</span></div>' +
        '<div class="pdf-kop-party"><strong>KONSULTAN PENGAWAS</strong><span>' + esc(rec.pengawasNama || 'Pengawas Lapangan') + '</span></div>' +
        '<div class="pdf-kop-party"><strong>KONTRAKTOR</strong><span>' + esc(rec.kontraktorNama || 'QC Engineer') + '</span></div>' +
      '</div>' +
      '<div class="pdf-kop-title">' + esc(formDef.judulKop) + '</div>' +
      '<div class="pdf-kop-meta">' +
        '<span>No. Form: <strong>' + esc(formDef.noForm) + '</strong> · Rev. 0</span>' +
        '<span>Bidang: <strong>' + esc(formDef.bidang) + '</strong></span>' +
        '<span>Acuan: ' + esc(formDef.acuan) + '</span>' +
        '<span>' + getStatusTagHtml(rec) + (rec.id ? ' · ' + esc(rec.id) + ' (v' + rec.version + ')' : '') + '</span>' +
      '</div>' +
    '</div>';

    // 2. GRID METADATA HEADER
    html += renderMetadataGridHtml(formDef, rec, kEdit);

    // 3. PERINGATAN LUNAK (NON-BLOKIR)
    if (warnings.length > 0) {
      html += '<div class="warnings-box" role="alert">' +
        '<strong>CATATAN PERINGATAN TEKNIS (VALIDASI LUNAK)</strong>' +
        '<ul>' + warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
      '</div>';
    }

    // 4. TABEL DAFTAR SIMAK UTAMA
    html += renderChecklistTableHtml(formDef, rec, kEdit, pEdit);

    // 5. SUB-TABEL PENGUJIAN / LOG LAPANGAN
    formDef.subtables.forEach(function (st) {
      html += renderSubtableHtml(formDef, st, rec, kEdit, pEdit);
    });

    // 6. FOOTER CATATAN, HASIL, NCR, & TANDA TANGAN
    html += renderFooterBoxHtml(rec, kEdit, pEdit);

    // 7. BILAH AKSI KONTEKSTUAL
    html += renderActionBarHtml(rec);

    // 8. RIWAYAT AUDIT LOG
    if (state.activeAuditLogs.length > 0) {
      html += '<details class="audit-details no-print"><summary>Riwayat Perubahan / Audit Log (' + state.activeAuditLogs.length + ' terakhir)</summary>' +
        '<div class="table-scroll" style="margin-top:8px;margin-bottom:0;"><table class="qc-table"><thead><tr><th>Waktu</th><th>Peran</th><th>Nama</th><th>Aksi</th><th>Ringkasan</th></tr></thead><tbody>' +
        state.activeAuditLogs.map(function (lg) {
          return '<tr><td class="mono-meta">' + esc(formatDateTimeShort(lg.timestamp)) + '</td><td>' + esc(lg.peran) + '</td><td>' + esc(lg.nama) + '</td><td class="mono-meta">' + esc(lg.aksi) + '</td><td>' + esc(lg.ringkasan) + '</td></tr>';
        }).join('') +
        '</tbody></table></div></details>';
    }

    container.innerHTML = html;
    bindFormSheetEvents(formDef);
    if (restoreFocusSelector) {
      const targetEl = container.querySelector(restoreFocusSelector);
      if (targetEl && typeof targetEl.focus === 'function') {
        targetEl.focus();
      }
    }
  }

  function renderMetadataGridHtml(formDef, rec, kEdit) {
    const dis = kEdit ? '' : ' disabled';
    const cpmList = SCHEMA.CPM_ACTIVITIES_BY_FORM[formDef.noForm] || [];
    const cpmOptions = '<option value="">-- Opsional: pilih aktivitas CPM --</option>' +
      cpmList.map(function (a) {
        const sel = String(rec.noAktivitas) === String(a.noAktivitas) ? ' selected' : '';
        return '<option value="' + esc(a.noAktivitas) + '"' + sel + '>' + esc(a.label + ' (mg ' + a.mulaiKal + '-' + a.selesaiKal + ')') + '</option>';
      }).join('');

    let html = '<div class="meta-grid">' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaTanggal">Tanggal Inspeksi</label>' +
        '<input type="date" id="metaTanggal" class="cad-input" data-core-field="tanggal" value="' + esc(rec.tanggal) + '"' + dis + ' />' +
      '</div>' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaJam">Jam Pemeriksaan</label>' +
        '<input type="text" id="metaJam" class="cad-input" data-core-field="jam" value="' + esc(rec.jam) + '" placeholder="HH:mm"' + dis + ' />' +
      '</div>' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaLokasi">Lokasi / STA / Segmen / No. Tiang</label>' +
        '<input type="text" id="metaLokasi" class="cad-input" data-core-field="lokasi" value="' + esc(rec.lokasi) + '" placeholder="contoh: Abutment A1 / STA 0+120"' + dis + ' />' +
      '</div>' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaAktivitas">Referensi Aktivitas CPM (Opsional)</label>' +
        '<select id="metaAktivitas" class="cad-input" data-core-field="noAktivitas"' + dis + '>' + cpmOptions + '</select>' +
      '</div>';

    formDef.metadataFields.forEach(function (field) {
      const val = rec.metadata[field.key];
      const fieldId = 'metaField_' + field.key;
      if (field.type === 'checkboxes') {
        const arr = Array.isArray(val) ? val : [];
        html += '<div class="form-field">' +
          '<span class="field-label">' + esc(field.label) + '</span>' +
          '<div class="checkbox-row">' +
            field.options.map(function (opt) {
              const chk = arr.includes(opt) ? ' checked' : '';
              return '<label class="checkbox-chip"><input type="checkbox" data-meta-check="' + esc(field.key) + '" value="' + esc(opt) + '"' + chk + dis + ' /><span>' + esc(opt) + '</span></label>';
            }).join('') +
          '</div>' +
        '</div>';
      } else if (field.type === 'select') {
        html += '<div class="form-field">' +
          '<label class="field-label" for="' + esc(fieldId) + '">' + esc(field.label) + '</label>' +
          '<select id="' + esc(fieldId) + '" class="cad-input" data-meta-field="' + esc(field.key) + '"' + dis + '>' +
            field.options.map(function (opt) {
              const sel = String(val || '') === String(opt) ? ' selected' : '';
              return '<option value="' + esc(opt) + '"' + sel + '>' + esc(opt || '-- Pilih --') + '</option>';
            }).join('') +
          '</select>' +
        '</div>';
      } else {
        const ro = field.readOnlyDefault ? ' readonly' : '';
        html += '<div class="form-field">' +
          '<label class="field-label" for="' + esc(fieldId) + '">' + esc(field.label) + '</label>' +
          '<input type="text" id="' + esc(fieldId) + '" class="cad-input" data-meta-field="' + esc(field.key) + '" value="' + esc(val || '') + '" placeholder="' + esc(field.placeholder || '') + '"' + dis + ro + ' />' +
        '</div>';
      }
    });

    html += '<div class="form-field">' +
        '<label class="field-label" for="metaHoldPoint">Pengajuan Hold Point (H, >= 24 jam sebelumnya)</label>' +
        '<select id="metaHoldPoint" class="cad-input" data-core-field="holdPointDiajukan"' + dis + '>' +
          '<option value="Tidak"' + (rec.holdPointDiajukan !== 'Ya' ? ' selected' : '') + '>Tidak</option>' +
          '<option value="Ya"' + (rec.holdPointDiajukan === 'Ya' ? ' selected' : '') + '>Ya - Diajukan sebagai Hold Point (H)</option>' +
        '</select>' +
      '</div>' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaRefId">Ref. ID Inspeksi (Opsional, mis. Izin Cor QC-STR-01)</label>' +
        '<input type="text" id="metaRefId" class="cad-input" data-core-field="refInspeksiId" value="' + esc(rec.refInspeksiId) + '" placeholder="contoh: INSP-20261216-001"' + dis + ' />' +
      '</div>' +
      '<div class="form-field">' +
        '<label class="field-label" for="metaRefNcr">Ref. No. NCR (Jika Inspeksi Ulang)</label>' +
        '<input type="text" id="metaRefNcr" class="cad-input" data-core-field="refNcr" value="' + esc(rec.refNcr) + '" placeholder="contoh: NCR-2026-001"' + dis + ' />' +
      '</div>';

    if (rec.cuacaSnapshot) {
      html += '<div class="form-field is-full">' +
        '<span class="mono-meta">Snapshot Cuaca Tersimpan (' + esc(rec.cuacaSnapshot.sumber || 'Open-Meteo') + ' · ' + esc(formatDateTimeShort(rec.cuacaSnapshot.waktu)) + '): ' +
        esc(rec.cuacaSnapshot.cuaca) + ', hujan ' + esc(rec.cuacaSnapshot.hujanMm) + ' mm/jam, angin ' + esc(rec.cuacaSnapshot.anginMs) + ' m/dtk, suhu ' + esc(rec.cuacaSnapshot.suhuC) + '°C</span>' +
      '</div>';
    }

    html += '</div>';
    return html;
  }

  function renderChecklistTableHtml(formDef, rec, kEdit, pEdit) {
    let body = '';
    formDef.groups.forEach(function (g) {
      const hpTag = g.isHoldPoint ? '<span class="hp-badge">H · HOLD POINT · AJUKAN >= 24 JAM</span>' : '';
      body += '<tr class="group-row ' + (g.isHoldPoint ? 'is-hold-point' : '') + '">' +
        '<td class="mono-meta">' + esc(g.groupNo) + '</td>' +
        '<td colspan="6">' + esc(g.title) + hpTag + '</td>' +
      '</tr>';

      g.items.forEach(function (it) {
        const entry = rec.checklist[it.code] || {};
        const kVal = entry.kontraktorStatus || '';
        const pVal = entry.pengawasStatus || '';
        const kKet = entry.keteranganKontraktor || '';
        const pKet = entry.keteranganPengawas || '';
        const subLetter = '(' + it.code.slice(-1) + ')';
        const itemHpTag = it.isHoldPoint && !g.isHoldPoint ? '<span class="hp-badge">H · HOLD POINT</span>' : '';

        body += '<tr class="' + (it.isHoldPoint ? 'is-hold-point' : '') + '">' +
          '<td class="mono-meta">' + esc(subLetter) + '</td>' +
          '<td>' + esc(it.text) + itemHpTag + '</td>' +
          '<td>' + esc(it.criteria) + '</td>' +
          '<td>' + esc(it.method) + '</td>' +
          '<td>' +
            '<div class="yn-group" role="group" aria-label="Kontraktor butir ' + esc(it.code) + '">' +
              '<button type="button" class="yn-btn ' + (kVal === 'Ya' ? 'is-ya' : '') + '" data-check-role="KONTRAKTOR" data-check-code="' + esc(it.code) + '" data-check-val="Ya" aria-pressed="' + (kVal === 'Ya') + '"' + (kEdit ? '' : ' disabled') + '>Ya</button>' +
              '<button type="button" class="yn-btn ' + (kVal === 'Tdk' ? 'is-tdk' : '') + '" data-check-role="KONTRAKTOR" data-check-code="' + esc(it.code) + '" data-check-val="Tdk" aria-pressed="' + (kVal === 'Tdk') + '"' + (kEdit ? '' : ' disabled') + '>Tdk</button>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div class="yn-group" role="group" aria-label="Konsultan Pengawas butir ' + esc(it.code) + '">' +
              '<button type="button" class="yn-btn ' + (pVal === 'Ya' ? 'is-ya' : '') + '" data-check-role="KONSULTAN_PENGAWAS" data-check-code="' + esc(it.code) + '" data-check-val="Ya" aria-pressed="' + (pVal === 'Ya') + '"' + (pEdit ? '' : ' disabled') + '>Ya</button>' +
              '<button type="button" class="yn-btn ' + (pVal === 'Tdk' ? 'is-tdk' : '') + '" data-check-role="KONSULTAN_PENGAWAS" data-check-code="' + esc(it.code) + '" data-check-val="Tdk" aria-pressed="' + (pVal === 'Tdk') + '"' + (pEdit ? '' : ' disabled') + '>Tdk</button>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div class="ket-dual">' +
              '<input type="text" class="ket-input" data-ket-role="KONTRAKTOR" data-ket-code="' + esc(it.code) + '" value="' + esc(kKet) + '" placeholder="Ket. Kontraktor" aria-label="Keterangan Kontraktor butir ' + esc(it.code) + '"' + (kEdit ? '' : ' disabled') + ' />' +
              '<input type="text" class="ket-input" data-ket-role="KONSULTAN_PENGAWAS" data-ket-code="' + esc(it.code) + '" value="' + esc(pKet) + '" placeholder="Ket. Pengawas" aria-label="Keterangan Pengawas butir ' + esc(it.code) + '"' + (pEdit ? '' : ' disabled') + ' />' +
            '</div>' +
            '<div class="ket-print-only">' + esc(CALC.mergeKeteranganForPrint(kKet, pKet)) + '</div>' +
          '</td>' +
        '</tr>';
      });
    });

    return '<div class="table-scroll">' +
      '<table class="qc-table">' +
        '<thead><tr>' +
          '<th style="width:44px;">No.</th>' +
          '<th>Item yang Dicek</th>' +
          '<th>Kriteria / Toleransi</th>' +
          '<th style="width:88px;">Metode</th>' +
          '<th style="width:94px;">Kontraktor<br /><small>Ya / Tdk</small></th>' +
          '<th style="width:94px;">Pengawas<br /><small>Ya / Tdk</small></th>' +
          '<th style="width:190px;">Keterangan</th>' +
        '</tr></thead>' +
        '<tbody>' + body + '</tbody>' +
      '</table>' +
    '</div>';
  }

  function computeSubtableView(stKey, rows, rec) {
    if (stKey === 'Log_Ritase') {
      const s = CALC.calcRitaseSummary(rows);
      return {
        rows: rows,
        summaryText: 'Total: ' + s.totalRit + ' rit (' + s.totalVolume.toFixed(2) + ' m3) · SY-1: ' + s.byTujuan['SY-1'].rit + ' rit (' + s.byTujuan['SY-1'].volume.toFixed(2) + ' m3) · DA-1: ' + s.byTujuan['DA-1'].rit + ' rit (' + s.byTujuan['DA-1'].volume.toFixed(2) + ' m3) · DA-2: ' + s.byTujuan['DA-2'].rit + ' rit (' + s.byTujuan['DA-2'].volume.toFixed(2) + ' m3)'
      };
    }
    if (stKey === 'Log_Slump') {
      const s = CALC.evaluateSlumpRows(rows, rec.metadata.slumpMin, rec.metadata.slumpMax);
      return {
        rows: s.rows,
        summaryText: 'Total Volume Aktual: ' + s.totalVolume.toFixed(2) + ' m3 · Truk di luar rentang slump: ' + s.outOfRangeCount
      };
    }
    if (stKey === 'Log_Baut_Pra') {
      const s = CALC.evaluateBautPraRows(rows);
      return {
        rows: s.rows,
        summaryText: 'Set diuji: ' + s.filledSets + ' (minimal 3 set) · Gagal (< 247 kN): ' + s.failCount
      };
    }
    if (stKey === 'Log_Baut_Sambungan') {
      const s = CALC.calcBautSambunganSummary(rows);
      return {
        rows: rows,
        summaryText: 'Total Baut: ' + s.totalBaut + ' · Total Baut Ditolak: ' + s.totalDitolak
      };
    }
    if (stKey === 'Log_Tremie') {
      const s = CALC.evaluateTremieRows(rows, rec.metadata.panjangRencana || 13);
      return {
        rows: s.rows,
        summaryText: 'Kumulatif: ' + s.cumulativeVolume.toFixed(2) + ' m3 · Volume Teoretis: ' + (s.theoreticalVolume !== null ? s.theoreticalVolume.toFixed(3) + ' m3' : '-') + ' · Tremie < 2 m: ' + s.tremieShallowCount + ' · Slump luar 175-225 mm: ' + s.slumpOutCount
      };
    }
    if (stKey === 'Log_PIT_16') {
      const s = CALC.evaluatePitRows(rows);
      return {
        rows: s.rows,
        summaryText: 'Tiang diuji: ' + s.testedCount + ' / 16 · Tiang damaged/anomali: ' + s.damagedCount
      };
    }
    if (stKey === 'Log_Konus_Pasir') {
      const s = CALC.evaluateKonusPasirRows(rows);
      return {
        rows: s.rows,
        summaryText: 'Titik Lulus: ' + s.passCount + ' · Titik Tidak Lulus: ' + s.failCount
      };
    }
    return { rows: rows, summaryText: '' };
  }

  function renderSubtableHtml(_formDef, st, rec, kEdit, pEdit) {
    const rawRows = Array.isArray(rec.subtables[st.key]) ? rec.subtables[st.key] : [];
    const evaluated = computeSubtableView(st.key, rawRows, rec);
    const displayRows = evaluated.rows;

    let headCols = '<th style="width:42px;">No.</th>';
    st.columns.forEach(function (col) {
      headCols += '<th>' + esc(col.label) + '</th>';
    });
    if (!st.fixedRows && kEdit) {
      headCols += '<th class="no-print" style="width:74px;">Aksi</th>';
    }

    let bodyHtml = '';
    if (displayRows.length === 0) {
      const colSpan = st.columns.length + 1 + (!st.fixedRows && kEdit ? 1 : 0);
      bodyHtml = '<tr><td colspan="' + colSpan + '" class="muted-note">Belum ada baris data.' + (kEdit ? ' Klik "+ Tambah Baris" untuk mencatat data lapangan.' : '') + '</td></tr>';
    } else {
      displayRows.forEach(function (row, idx) {
        const isLockedBaut = st.key === 'Log_Baut_Sambungan' && String(row.parafPengawas || '').trim() !== '';
        bodyHtml += '<tr><td class="mono-meta">' + (idx + 1) + '</td>';
        st.columns.forEach(function (col) {
          const val = row[col.key] !== undefined && row[col.key] !== null ? String(row[col.key]) : '';
          const canEditCol = col.ownerRole === 'KONSULTAN_PENGAWAS'
            ? pEdit
            : (isLockedBaut ? false : kEdit);

          if (col.type === 'readonly') {
            bodyHtml += '<td class="mono-meta">' + esc(val) + '</td>';
          } else if (col.type === 'computed') {
            const cls = (val === 'Tdk' || (st.key === 'Log_Tremie' && row.tremieOk === false)) ? 'cell-flag-fail' : (val === 'Ya' ? 'cell-flag-ok' : 'mono-meta');
            bodyHtml += '<td class="' + cls + '" data-computed="' + esc(st.key + ':' + idx + ':' + col.key) + '">' + esc(val || '-') + '</td>';
          } else if (col.type === 'select') {
            bodyHtml += '<td><select class="sub-input" data-sub-key="' + esc(st.key) + '" data-sub-row="' + idx + '" data-sub-col="' + esc(col.key) + '"' + (canEditCol ? '' : ' disabled') + '>' +
              col.options.map(function (opt) {
                const sel = val === opt ? ' selected' : '';
                return '<option value="' + esc(opt) + '"' + sel + '>' + esc(opt || '-') + '</option>';
              }).join('') +
            '</select></td>';
          } else {
            let hint = '';
            if (st.key === 'Log_Slump' && col.key === 'slump' && row.slumpOk === false) {
              hint = ' <span class="cell-flag-fail">Luar rentang</span>';
            } else if (st.key === 'Log_Tremie' && col.key === 'tremieTerbenam' && row.tremieOk === false) {
              hint = ' <span class="cell-flag-fail">&lt; 2 m</span>';
            } else if (st.key === 'Log_PIT_16' && col.key === 'bta' && row.btaKategori) {
              hint = ' <span class="' + (row.saranKlasifikasi === 'damaged' ? 'cell-flag-fail' : 'cell-flag-ok') + '">' + esc(row.btaKategori) + '</span>';
            }
            const inputType = col.type === 'date' ? 'date' : 'text';
            bodyHtml += '<td><input type="' + inputType + '" class="sub-input" data-sub-key="' + esc(st.key) + '" data-sub-row="' + idx + '" data-sub-col="' + esc(col.key) + '" value="' + esc(val) + '" placeholder="' + esc(col.placeholder || '') + '"' + (canEditCol ? '' : ' disabled') + ' />' + hint + '</td>';
          }
        });

        if (!st.fixedRows && kEdit) {
          if (isLockedBaut) {
            bodyHtml += '<td class="no-print"><span class="mono-meta" title="Baris sudah diparaf Pengawas">Terkunci</span></td>';
          } else {
            bodyHtml += '<td class="no-print"><button type="button" class="btn btn-sm btn-outline" data-sub-del="' + esc(st.key) + '" data-sub-row="' + idx + '">Hapus</button></td>';
          }
        }
        bodyHtml += '</tr>';
      });
    }

    return '<div class="subtable-block">' +
      '<div class="subtable-head">' +
        '<h3 class="subtable-title">' + esc(st.title) + '</h3>' +
        (!st.fixedRows && kEdit ? '<button type="button" class="btn btn-sm btn-ink no-print" data-sub-add="' + esc(st.key) + '">+ Tambah Baris</button>' : '') +
      '</div>' +
      '<div class="table-scroll"><table class="qc-table"><thead><tr>' + headCols + '</tr></thead><tbody>' + bodyHtml + '</tbody></table></div>' +
      (evaluated.summaryText ? '<div class="subtable-summary" id="summary_' + esc(st.key) + '">' + esc(evaluated.summaryText) + '</div>' : '') +
      '<p class="subtable-footnote">' + esc(st.footnote) + '</p>' +
    '</div>';
  }

  function renderFooterBoxHtml(rec, kEdit, pEdit) {
    const disK = kEdit ? '' : ' disabled';
    const disP = pEdit ? '' : ' disabled';
    const hasilOpts = ['Diterima', 'Diterima dengan catatan', 'Ditolak'];

    return '<div class="footer-box">' +
      '<div class="footer-notes-grid">' +
        '<div class="footer-note-col">' +
          '<label class="field-label" for="catatanKontraktor">Catatan / Temuan Kontraktor (QC Engineer)</label>' +
          '<textarea id="catatanKontraktor" class="cad-textarea" data-core-field="catatanKontraktor" placeholder="Catatan pelaksanaan / penyiapan oleh Kontraktor"' + disK + '>' + esc(rec.catatanKontraktor) + '</textarea>' +
        '</div>' +
        '<div class="footer-note-col">' +
          '<label class="field-label" for="catatanPengawas">Catatan / Temuan Konsultan Pengawas (Pengawas Lapangan)</label>' +
          '<textarea id="catatanPengawas" class="cad-textarea" data-core-field="catatanPengawas" placeholder="Catatan hasil pemeriksaan / instruksi Konsultan Pengawas"' + disP + '>' + esc(rec.catatanPengawas) + '</textarea>' +
        '</div>' +
      '</div>' +
      '<div class="hasil-bar">' +
        '<strong>Hasil pemeriksaan:</strong>' +
        hasilOpts.map(function (opt) {
          const chk = rec.hasil === opt ? ' checked' : '';
          return '<label class="checkbox-chip"><input type="radio" name="hasilPemeriksaan" value="' + esc(opt) + '"' + chk + disP + ' /><span>' + esc(opt) + '</span></label>';
        }).join('') +
        '<label class="checkbox-chip"><span>No. NCR:</span>' +
          '<input type="text" id="inputNoNcr" class="cad-input" style="width:165px;" data-core-field="noNcr" value="' + esc(rec.noNcr) + '" placeholder="NCR-2026-001"' + (pEdit && rec.hasil === 'Ditolak' ? '' : ' disabled') + ' />' +
        '</label>' +
        (rec.statusNcr ? '<span class="status-tag ' + (rec.statusNcr === 'Terbuka' ? 'is-critical' : 'is-blue') + '">Status NCR: ' + esc(rec.statusNcr) + '</span>' : '') +
      '</div>' +
      '<div class="sign-grid">' +
        '<div class="sign-box">' +
          '<div class="sign-role">Diperiksa dan disiapkan oleh<br />KONTRAKTOR (QC Engineer)</div>' +
          '<div class="sign-space">' + esc(rec.kontraktorNama ? '[ Disahkan secara elektronik ]' : '( Belum ditandatangani )') + '</div>' +
          '<div class="sign-meta">Nama: <strong>' + esc(rec.kontraktorNama || '-') + '</strong><br />Tanggal &amp; jam: ' + esc(formatDateTimeShort(rec.kontraktorWaktu)) + '</div>' +
        '</div>' +
        '<div class="sign-box">' +
          '<div class="sign-role">Diperiksa dan disetujui oleh<br />KONSULTAN PENGAWAS (Pengawas Lapangan)</div>' +
          '<div class="sign-space">' + esc(rec.pengawasNama ? '[ Disahkan secara elektronik ]' : '( Belum ditandatangani )') + '</div>' +
          '<div class="sign-meta">Nama: <strong>' + esc(rec.pengawasNama || '-') + '</strong><br />Tanggal &amp; jam: ' + esc(formatDateTimeShort(rec.pengawasWaktu)) + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderActionBarHtml(rec) {
    const kEdit = canKontraktorEdit();
    const pEdit = canPengawasEdit();
    const isK = state.configured && state.session && state.session.role === 'KONTRAKTOR';
    const isP = state.configured && state.session && state.session.role === 'KONSULTAN_PENGAWAS';

    let leftInfo = '';
    let buttons = '';

    if (!state.configured) {
      leftInfo = '<span class="muted-note">Mode Pratinjau &amp; Cetak A4 (Spreadsheet belum dihubungkan di config.js).</span>';
      buttons = '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (!state.session) {
      leftInfo = '<span class="muted-note">Mode Baca (Tamu). Masuk sebagai Kontraktor atau Konsultan Pengawas untuk mengisi atau mengubah data.</span>';
      buttons = '<button type="button" class="btn btn-outline" data-action="open-login">Masuk</button>' +
        '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (rec.isTemplatePreview) {
      leftInfo = '<span class="muted-note">Sedang menampilkan template kosong ' + esc(rec.noForm) + '.</span>';
      if (isK) {
        buttons += '<button type="button" class="btn btn-blue" data-action="new-inspection">+ Buat Inspeksi Baru</button>';
      }
      buttons += '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (kEdit) {
      leftInfo = '<span class="muted-note">Mode Kontraktor · ' + esc(rec.id || 'Draft Baru') + (state.dirty ? ' (belum disimpan)' : '') + '</span>';
      buttons = '<button type="button" class="btn btn-outline" data-action="save-draft"' + (state.saving ? ' disabled' : '') + '>Simpan Draft</button>' +
        '<button type="button" class="btn btn-blue" data-action="submit-contractor"' + (state.saving ? ' disabled' : '') + '>Ajukan ke Pengawas</button>' +
        (rec.id ? '<button type="button" class="btn btn-danger" data-action="cancel-draft"' + (state.saving ? ' disabled' : '') + '>Batalkan Draft</button>' : '') +
        '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (pEdit) {
      leftInfo = '<span class="muted-note">Mode Verifikasi Konsultan Pengawas · ' + esc(rec.id) + '</span>';
      buttons = '<button type="button" class="btn btn-outline" data-action="save-progress"' + (state.saving ? ' disabled' : '') + '>Simpan Progres</button>' +
        '<button type="button" class="btn btn-outline" data-action="return-draft"' + (state.saving ? ' disabled' : '') + '>Kembalikan ke Kontraktor</button>' +
        '<button type="button" class="btn btn-blue" data-action="finalize-supervisor"' + (state.saving ? ' disabled' : '') + '>Sahkan Hasil</button>' +
        '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (isK && rec.statusAlur === 'Selesai Diverifikasi' && rec.hasil === 'Ditolak') {
      leftInfo = '<span class="muted-note">Rekaman Ditolak (' + esc(rec.noNcr) + ') terkunci historis. Buat inspeksi ulang baru untuk tindak lanjut.</span>';
      buttons = '<button type="button" class="btn btn-blue" data-action="reinspect">+ Buat Inspeksi Ulang (Ref NCR)</button>' +
        '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else if (isP && rec.statusAlur === 'Selesai Diverifikasi' && rec.hasil === 'Ditolak' && rec.statusNcr === 'Terbuka') {
      leftInfo = '<span class="muted-note">NCR ' + esc(rec.noNcr) + ' masih Terbuka. Tutup setelah inspeksi ulang diterima.</span>';
      buttons = '<button type="button" class="btn btn-danger" data-action="close-ncr"' + (state.saving ? ' disabled' : '') + '>Tutup NCR</button>' +
        '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    } else {
      leftInfo = '<span class="muted-note">Status: ' + esc(rec.statusAlur) + ' (Read-only untuk peran Anda saat ini).</span>';
      buttons = '<button type="button" class="btn btn-ink" data-action="print">Cetak A4</button>';
    }

    return '<div class="action-bar no-print">' +
      '<div>' + leftInfo + '</div>' +
      '<div class="action-bar-group">' + buttons + '</div>' +
    '</div>';
  }

  function bindFormSheetEvents(formDef) {
    const view = el('formSheetView');
    if (!view) return;
    const rec = state.activeRecord;

    view.querySelectorAll('[data-core-field]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        const key = inp.getAttribute('data-core-field');
        rec[key] = inp.value;
        state.dirty = true;
      });
      inp.addEventListener('change', function () {
        const key = inp.getAttribute('data-core-field');
        rec[key] = inp.value;
        state.dirty = true;
        if (key === 'holdPointDiajukan') renderFormSheet('#metaHoldPoint');
      });
    });

    view.querySelectorAll('[data-meta-field]').forEach(function (inp) {
      const handler = function () {
        const key = inp.getAttribute('data-meta-field');
        rec.metadata[key] = inp.value;
        state.dirty = true;
        if (formDef.noForm === 'QC-STR-02' && key === 'kelasBeton') {
          if (inp.value.includes("10") && !rec.metadata.slumpMin) {
            rec.metadata.slumpMin = '60';
            rec.metadata.slumpMax = '100';
            renderFormSheet();
          } else if (inp.value.includes("30") && !rec.metadata.slumpMin) {
            rec.metadata.slumpMin = '80';
            rec.metadata.slumpMax = '120';
            renderFormSheet();
          } else if (inp.value.includes("40") && !rec.metadata.slumpMin) {
            rec.metadata.slumpMin = '100';
            rec.metadata.slumpMax = '140';
            renderFormSheet();
          }
        }
        if ((key === 'slumpMin' || key === 'slumpMax' || key === 'panjangRencana') && inp.type === 'text') {
          refreshSubtableComputations(formDef, rec);
        }
      };
      inp.addEventListener('input', handler);
      inp.addEventListener('change', handler);
    });

    view.querySelectorAll('[data-meta-check]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        const key = chk.getAttribute('data-meta-check');
        const arr = Array.isArray(rec.metadata[key]) ? rec.metadata[key].slice() : [];
        if (chk.checked && !arr.includes(chk.value)) arr.push(chk.value);
        if (!chk.checked) {
          const i = arr.indexOf(chk.value);
          if (i >= 0) arr.splice(i, 1);
        }
        rec.metadata[key] = arr;
        state.dirty = true;
      });
    });

    view.querySelectorAll('[data-check-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const role = btn.getAttribute('data-check-role');
        const code = btn.getAttribute('data-check-code');
        const val = btn.getAttribute('data-check-val');
        if (!rec.checklist[code]) {
          rec.checklist[code] = { kontraktorStatus: '', keteranganKontraktor: '', pengawasStatus: '', keteranganPengawas: '' };
        }
        const field = role === 'KONTRAKTOR' ? 'kontraktorStatus' : 'pengawasStatus';
        rec.checklist[code][field] = rec.checklist[code][field] === val ? '' : val;
        state.dirty = true;
        renderFormSheet('[data-check-role="' + role + '"][data-check-code="' + code + '"][data-check-val="' + val + '"]');
      });
    });

    view.querySelectorAll('[data-ket-code]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        const role = inp.getAttribute('data-ket-role');
        const code = inp.getAttribute('data-ket-code');
        if (!rec.checklist[code]) {
          rec.checklist[code] = { kontraktorStatus: '', keteranganKontraktor: '', pengawasStatus: '', keteranganPengawas: '' };
        }
        const field = role === 'KONTRAKTOR' ? 'keteranganKontraktor' : 'keteranganPengawas';
        rec.checklist[code][field] = inp.value;
        state.dirty = true;
        const printDiv = inp.closest('td').querySelector('.ket-print-only');
        if (printDiv) {
          printDiv.textContent = CALC.mergeKeteranganForPrint(
            rec.checklist[code].keteranganKontraktor,
            rec.checklist[code].keteranganPengawas
          );
        }
      });
    });

    view.querySelectorAll('[data-sub-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const stKey = btn.getAttribute('data-sub-add');
        const stDef = formDef.subtables.find(function (s) { return s.key === stKey; });
        if (!stDef) return;
        const newRow = {};
        stDef.columns.forEach(function (c) {
          newRow[c.key] = c.key === 'syarat' ? '95' : '';
        });
        if (stKey === 'Log_Baut_Sambungan') {
          newRow.rowId = 'ROW-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
        }
        if (!Array.isArray(rec.subtables[stKey])) rec.subtables[stKey] = [];
        const newIdx = rec.subtables[stKey].length;
        rec.subtables[stKey].push(newRow);
        state.dirty = true;
        renderFormSheet('[data-sub-key="' + stKey + '"][data-sub-row="' + newIdx + '"]');
      });
    });

    view.querySelectorAll('[data-sub-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const stKey = btn.getAttribute('data-sub-del');
        const idx = Number(btn.getAttribute('data-sub-row'));
        if (Array.isArray(rec.subtables[stKey]) && idx >= 0 && idx < rec.subtables[stKey].length) {
          rec.subtables[stKey].splice(idx, 1);
          state.dirty = true;
          renderFormSheet('[data-sub-add="' + stKey + '"]');
        }
      });
    });

    view.querySelectorAll('[data-sub-key]').forEach(function (inp) {
      const updateRow = function () {
        const stKey = inp.getAttribute('data-sub-key');
        const idx = Number(inp.getAttribute('data-sub-row'));
        const col = inp.getAttribute('data-sub-col');
        if (rec.subtables[stKey] && rec.subtables[stKey][idx]) {
          rec.subtables[stKey][idx][col] = inp.value;
          state.dirty = true;
          refreshSubtableComputations(formDef, rec);
        }
      };
      inp.addEventListener('input', updateRow);
      inp.addEventListener('change', updateRow);
    });

    view.querySelectorAll('input[name="hasilPemeriksaan"]').forEach(function (rad) {
      rad.addEventListener('change', function () {
        rec.hasil = rad.value;
        if (rec.hasil === 'Ditolak' && !rec.noNcr) {
          rec.noNcr = suggestNextNcrNumber();
        }
        state.dirty = true;
        renderFormSheet('input[name="hasilPemeriksaan"][value="' + rec.hasil + '"]');
      });
    });

    view.querySelectorAll('[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.getAttribute('data-action');
        if (act === 'print') window.print();
        else if (act === 'open-login') openLoginModal();
        else if (act === 'new-inspection') startNewInspection();
        else if (act === 'save-draft') saveContractorFlow('draft');
        else if (act === 'submit-contractor') saveContractorFlow('submit');
        else if (act === 'cancel-draft') promptCancelDraft();
        else if (act === 'reinspect') startReinspectionFromNcr();
        else if (act === 'save-progress') saveSupervisorFlow('progress');
        else if (act === 'return-draft') promptReturnToDraft();
        else if (act === 'finalize-supervisor') promptFinalizeSupervisor();
        else if (act === 'close-ncr') promptCloseNcr();
      });
    });
  }

  function refreshSubtableComputations(formDef, rec) {
    formDef.subtables.forEach(function (st) {
      const rawRows = Array.isArray(rec.subtables[st.key]) ? rec.subtables[st.key] : [];
      const evaluated = computeSubtableView(st.key, rawRows, rec);
      evaluated.rows.forEach(function (r, idx) {
        st.columns.forEach(function (col) {
          if (col.type !== 'computed') return;
          const cell = document.querySelector('[data-computed="' + st.key + ':' + idx + ':' + col.key + '"]');
          if (cell) {
            const v = r[col.key] !== undefined && r[col.key] !== null ? String(r[col.key]) : '-';
            cell.textContent = v || '-';
            cell.className = (v === 'Tdk') ? 'cell-flag-fail' : (v === 'Ya' ? 'cell-flag-ok' : 'mono-meta');
          }
          if (rec.subtables[st.key] && rec.subtables[st.key][idx]) {
            rec.subtables[st.key][idx][col.key] = r[col.key] !== undefined && r[col.key] !== null ? String(r[col.key]) : '';
          }
        });
      });
      const sumEl = el('summary_' + st.key);
      if (sumEl && evaluated.summaryText) {
        sumEl.textContent = evaluated.summaryText;
      }
    });
  }

  function suggestNextNcrNumber() {
    const year = new Date().getFullYear();
    const prefix = 'NCR-' + year + '-';
    let maxN = 0;
    state.summaryItems.forEach(function (it) {
      if (it.noNcr && it.noNcr.startsWith(prefix)) {
        const n = Number(it.noNcr.slice(prefix.length));
        if (Number.isFinite(n) && n > maxN) maxN = n;
      }
    });
    return prefix + String(maxN + 1).padStart(3, '0');
  }

  /* ===== SAVE & WORKFLOW ACTIONS ===== */
  function buildEvaluatedSubtablesForSave(formDef, rec) {
    const out = {};
    formDef.subtables.forEach(function (st) {
      const raw = Array.isArray(rec.subtables[st.key]) ? rec.subtables[st.key] : [];
      const ev = computeSubtableView(st.key, raw, rec);
      out[st.key] = ev.rows;
    });
    return out;
  }

  async function saveContractorFlow(mode) {
    if (!canKontraktorEdit() || state.saving) return;
    const formDef = SCHEMA.getFormById(state.activeFormId);
    const rec = state.activeRecord;
    state.saving = true;
    renderFormSheet();
    try {
      const res = await API.postAction('save_contractor', {
        mode: mode,
        inspection: {
          id: rec.id || '',
          version: rec.version,
          noForm: rec.noForm,
          tanggal: rec.tanggal,
          jam: rec.jam,
          mingguKal: rec.mingguKal,
          noAktivitas: rec.noAktivitas,
          lokasi: rec.lokasi,
          metadata: rec.metadata,
          cuacaSnapshot: rec.cuacaSnapshot,
          holdPointDiajukan: rec.holdPointDiajukan,
          refInspeksiId: rec.refInspeksiId,
          refNcr: rec.refNcr,
          catatanKontraktor: rec.catatanKontraktor
        },
        checklist: rec.checklist,
        subtables: buildEvaluatedSubtablesForSave(formDef, rec)
      }, cfg);

      rec.id = res.id;
      rec.version = res.version;
      rec.statusAlur = res.statusAlur;
      rec.isTemplatePreview = false;
      state.dirty = false;
      showBanner('success', mode === 'submit'
        ? 'Inspeksi ' + res.id + ' berhasil diajukan ke Konsultan Pengawas (v' + res.version + ').'
        : 'Draft ' + res.id + ' berhasil disimpan ke Google Spreadsheet (v' + res.version + ').');
      await loadSummary();
      await openInspectionById(res.id);
    } catch (err) {
      handleWriteError(err);
    } finally {
      state.saving = false;
      renderFormSheet();
    }
  }

  async function saveSupervisorFlow(mode) {
    if (!canPengawasEdit() || state.saving) return;
    const rec = state.activeRecord;
    if (mode === 'finalize') {
      if (!rec.hasil) {
        showBanner('error', 'Pilih Hasil pemeriksaan terlebih dahulu (Diterima, Diterima dengan catatan, atau Ditolak).');
        return;
      }
      if (rec.hasil === 'Ditolak' && !String(rec.noNcr || '').trim()) {
        showBanner('error', 'Nomor NCR wajib diisi apabila hasil pemeriksaan Ditolak.');
        return;
      }
    }

    const bautParaf = {};
    if (Array.isArray(rec.subtables.Log_Baut_Sambungan)) {
      rec.subtables.Log_Baut_Sambungan.forEach(function (r) {
        if (r.rowId) bautParaf[r.rowId] = r.parafPengawas || '';
      });
    }

    state.saving = true;
    renderFormSheet();
    try {
      const res = await API.postAction('save_supervisor', {
        mode: mode,
        id: rec.id,
        version: rec.version,
        checklist: rec.checklist,
        bautParafPengawas: bautParaf,
        catatanPengawas: rec.catatanPengawas,
        hasil: rec.hasil,
        noNcr: rec.noNcr
      }, cfg);

      rec.version = res.version;
      rec.statusAlur = res.statusAlur;
      if (res.hasil !== undefined) rec.hasil = res.hasil;
      if (res.noNcr !== undefined) rec.noNcr = res.noNcr;
      if (res.statusNcr !== undefined) rec.statusNcr = res.statusNcr;
      state.dirty = false;
      const msg = mode === 'finalize'
        ? 'Hasil inspeksi ' + rec.id + ' disahkan: ' + res.hasil + (res.noNcr ? ' (' + res.noNcr + ')' : '') + '.'
        : (mode === 'return_to_draft'
          ? 'Inspeksi ' + rec.id + ' dikembalikan ke Kontraktor untuk koreksi.'
          : 'Progres verifikasi Konsultan Pengawas tersimpan (v' + res.version + ').');
      showBanner('success', msg);
      await loadSummary();
      await openInspectionById(rec.id);
    } catch (err) {
      handleWriteError(err);
    } finally {
      state.saving = false;
      renderFormSheet();
    }
  }

  function promptCancelDraft() {
    const rec = state.activeRecord;
    if (!rec || !rec.id) return;
    openDialog('Batalkan Draft Inspeksi',
      '<p>Draft <strong>' + esc(rec.id) + '</strong> akan diberi status <strong>Dibatalkan</strong> dan dikecualikan dari KPI aktif (tetap tercatat di Audit Log).</p>' +
      '<div class="form-field"><label class="field-label" for="dlgReason">Alasan pembatalan</label><input type="text" id="dlgReason" class="cad-input" placeholder="contoh: Salah pilih form / duplikat" /></div>',
      [
        { label: 'Batal', cls: 'btn-outline', onClick: closeDialog },
        {
          label: 'Ya, Batalkan Draft',
          cls: 'btn-danger',
          onClick: async function () {
            const reason = (el('dlgReason') && el('dlgReason').value) || 'Draft dibatalkan';
            closeDialog();
            state.saving = true;
            renderFormSheet();
            try {
              await API.postAction('cancel_draft', { id: rec.id, version: rec.version, reason: reason }, cfg);
              state.dirty = false;
              showBanner('info', 'Draft ' + rec.id + ' telah dibatalkan.');
              await loadSummary();
              await selectForm(state.activeFormId);
            } catch (err) {
              handleWriteError(err);
            } finally {
              state.saving = false;
              renderFormSheet();
            }
          }
        }
      ]
    );
  }

  function promptReturnToDraft() {
    const rec = state.activeRecord;
    openDialog('Kembalikan ke Kontraktor',
      '<p>Kembalikan <strong>' + esc(rec.id) + '</strong> ke status <strong>Draft Kontraktor</strong> untuk koreksi data? Verifikasi Pengawas dan paraf baut yang sudah diisi akan tetap dipertahankan.</p>',
      [
        { label: 'Batal', cls: 'btn-outline', onClick: closeDialog },
        { label: 'Kembalikan', cls: 'btn-ink', onClick: function () { closeDialog(); saveSupervisorFlow('return_to_draft'); } }
      ]
    );
  }

  function promptFinalizeSupervisor() {
    const formDef = SCHEMA.getFormById(state.activeFormId);
    const rec = state.activeRecord;
    if (!rec.hasil) {
      showBanner('error', 'Pilih Hasil pemeriksaan terlebih dahulu sebelum mengesahkan.');
      return;
    }
    if (rec.hasil === 'Ditolak' && !String(rec.noNcr || '').trim()) {
      showBanner('error', 'Nomor NCR wajib diisi jika Hasil pemeriksaan adalah Ditolak.');
      return;
    }
    const warnings = CALC.evaluateInspectionWarnings(formDef, rec);
    let body = '<p>Anda akan mengesahkan <strong>' + esc(rec.id) + '</strong> dengan hasil: <strong>' + esc(rec.hasil) + '</strong>' +
      (rec.hasil === 'Ditolak' ? ' (No. NCR: <strong>' + esc(rec.noNcr) + '</strong>)' : '') +
      '. Setelah disahkan, rekaman ini terkunci permanen sebagai arsip mutu.</p>';
    if (warnings.length > 0) {
      body += '<div class="warnings-box"><strong>Peringatan terdeteksi:</strong><ul>' +
        warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
    }
    openDialog('Konfirmasi Pengesahan Hasil', body, [
      { label: 'Periksa Lagi', cls: 'btn-outline', onClick: closeDialog },
      { label: 'Sahkan Hasil', cls: 'btn-blue', onClick: function () { closeDialog(); saveSupervisorFlow('finalize'); } }
    ]);
  }

  function promptCloseNcr() {
    const rec = state.activeRecord;
    openDialog('Tutup NCR ' + rec.noNcr,
      '<p>Tutup status NCR <strong>' + esc(rec.noNcr) + '</strong> pada rekaman <strong>' + esc(rec.id) + '</strong>? Hasil historis tetap tercatat sebagai Ditolak, sementara Status NCR berubah menjadi Ditutup.</p>' +
      '<div class="form-field"><label class="field-label" for="dlgCloseNote">Catatan penutupan NCR (mis. ID inspeksi ulang yang diterima)</label><input type="text" id="dlgCloseNote" class="cad-input" placeholder="contoh: Ditutup berdasarkan INSP-20261217-002" /></div>',
      [
        { label: 'Batal', cls: 'btn-outline', onClick: closeDialog },
        {
          label: 'Tutup NCR',
          cls: 'btn-danger',
          onClick: async function () {
            const note = (el('dlgCloseNote') && el('dlgCloseNote').value) || '';
            closeDialog();
            state.saving = true;
            renderFormSheet();
            try {
              const closeRes = await API.postAction('close_ncr', { id: rec.id, version: rec.version, note: note }, cfg);
              rec.version = closeRes.version;
              rec.statusNcr = closeRes.statusNcr;
              showBanner('success', 'NCR ' + rec.noNcr + ' berhasil ditutup.');
              await loadSummary();
              await openInspectionById(rec.id);
            } catch (err) {
              handleWriteError(err);
            } finally {
              state.saving = false;
              renderFormSheet();
            }
          }
        }
      ]
    );
  }

  function startReinspectionFromNcr() {
    const prev = state.activeRecord;
    if (!prev) return;
    startNewInspection({
      lokasi: prev.lokasi,
      noAktivitas: prev.noAktivitas,
      metadata: Object.assign({}, prev.metadata),
      refInspeksiId: prev.id,
      refNcr: prev.noNcr,
      catatanKontraktor: 'Inspeksi ulang tindak lanjut ' + prev.noNcr + ' (dari ' + prev.id + ').'
    });
  }

  function handleWriteError(err) {
    const code = err && err.code;
    if (code === 'UNAUTHORIZED') {
      state.session = null;
      renderAuthBar();
      showBanner('error', 'Sesi login Anda telah kedaluwarsa. Isian draft pada layar masih aman di memori; silakan Masuk kembali lalu tekan Simpan.');
      openLoginModal();
      return;
    }
    if (code === 'CONFLICT') {
      openDialog('Konflik Perubahan Data (Versi Berbeda)',
        '<p>Data inspeksi ini telah diubah oleh pengguna lain di Google Spreadsheet saat Anda mengedit. Perubahan Anda tidak ditimpa otomatis agar data rekan kerja tetap aman.</p>',
        [
          { label: 'Tutup & Salin Catatan Manual', cls: 'btn-outline', onClick: closeDialog },
          {
            label: 'Muat Data Terbaru dari Spreadsheet',
            cls: 'btn-blue',
            onClick: function () {
              closeDialog();
              if (state.activeRecord && state.activeRecord.id) {
                openInspectionById(state.activeRecord.id);
              }
            }
          }
        ]
      );
      return;
    }
    showBanner('error', String((err && err.message) || 'Terjadi kesalahan saat menyimpan. Draft Anda masih tersimpan di layar, silakan coba lagi.'));
  }

  /* ===== RECAP VIEW & CSV EXPORT ===== */
  function updateRecapToggleUi() {
    const btn = el('btnToggleRecap');
    if (btn) {
      btn.textContent = state.recapOpen ? 'Kembali ke Form' : 'Rekap Inspeksi & NCR';
      btn.classList.toggle('btn-ink', state.recapOpen);
      btn.classList.toggle('btn-outline', !state.recapOpen);
    }
  }

  function renderRecapView() {
    const container = el('recapView');
    if (!container) return;

    const filtered = state.summaryItems.filter(function (it) {
      if (!state.showCancelled && it.statusAlur === 'Dibatalkan') return false;
      if (state.recapFilterBidang !== 'ALL' && it.bidang !== state.recapFilterBidang) return false;
      if (state.recapFilterStatus === 'MENUNGGU' && it.statusAlur !== 'Menunggu Pengawas') return false;
      if (state.recapFilterStatus === 'NCR' && !(it.hasil === 'Ditolak' && it.statusNcr === 'Terbuka')) return false;
      if (state.recapFilterStatus === 'DITERIMA' && !(it.hasil === 'Diterima' || it.hasil === 'Diterima dengan catatan')) return false;
      return true;
    });

    let rowsHtml = '';
    if (filtered.length === 0) {
      rowsHtml = '<tr><td colspan="9" class="muted-note">Belum ada inspeksi yang sesuai filter.</td></tr>';
    } else {
      rowsHtml = filtered.map(function (it) {
        return '<tr>' +
          '<td class="mono-meta"><button type="button" class="btn btn-sm btn-outline" data-recap-open="' + esc(it.id) + '">' + esc(it.id) + '</button></td>' +
          '<td class="mono-meta">' + esc(it.tanggal) + '</td>' +
          '<td class="mono-meta">' + esc(it.noForm) + '</td>' +
          '<td>' + esc(it.bidang) + '</td>' +
          '<td>' + esc(it.lokasi || '-') + '</td>' +
          '<td>' + getStatusTagHtml(it) + '</td>' +
          '<td class="mono-meta">' + esc(it.noNcr || '-') + '</td>' +
          '<td>' + esc(it.kontraktorNama || '-') + '</td>' +
          '<td>' + esc(it.pengawasNama || '-') + '</td>' +
        '</tr>';
      }).join('');
    }

    container.innerHTML = '<div class="cad-sec-head">' +
        '<div class="cad-sec-title-wrap"><span class="sec-num" aria-hidden="true">4</span><h2 class="cad-sec-title">REKAP SEMUA INSPEKSI &amp; NCR (SELARAS QC_LOG)</h2></div>' +
        '<span class="mono-meta">' + filtered.length + ' REKAMAN</span>' +
      '</div>' +
      '<div class="recap-controls">' +
        '<select id="recapBidangSel" class="cad-input" style="width:170px;">' +
          '<option value="ALL"' + (state.recapFilterBidang === 'ALL' ? ' selected' : '') + '>Semua Bidang</option>' +
          '<option value="MK"' + (state.recapFilterBidang === 'MK' ? ' selected' : '') + '>MK</option>' +
          '<option value="Struktur"' + (state.recapFilterBidang === 'Struktur' ? ' selected' : '') + '>Struktur</option>' +
          '<option value="Geotek"' + (state.recapFilterBidang === 'Geotek' ? ' selected' : '') + '>Geotek</option>' +
        '</select>' +
        '<select id="recapStatusSel" class="cad-input" style="width:210px;">' +
          '<option value="ALL"' + (state.recapFilterStatus === 'ALL' ? ' selected' : '') + '>Semua Status</option>' +
          '<option value="MENUNGGU"' + (state.recapFilterStatus === 'MENUNGGU' ? ' selected' : '') + '>Menunggu Pengawas</option>' +
          '<option value="DITERIMA"' + (state.recapFilterStatus === 'DITERIMA' ? ' selected' : '') + '>Diterima / Dgn Catatan</option>' +
          '<option value="NCR"' + (state.recapFilterStatus === 'NCR' ? ' selected' : '') + '>NCR Terbuka</option>' +
        '</select>' +
      '</div>' +
      '<div class="table-scroll"><table class="qc-table"><thead><tr>' +
        '<th>ID Inspeksi</th><th>Tanggal</th><th>No. Form</th><th>Bidang</th><th>Lokasi</th><th>Status / Hasil</th><th>No. NCR</th><th>Kontraktor</th><th>Pengawas</th>' +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';

    const bSel = el('recapBidangSel');
    const sSel = el('recapStatusSel');
    if (bSel) bSel.addEventListener('change', function () { state.recapFilterBidang = bSel.value; renderRecapView(); });
    if (sSel) sSel.addEventListener('change', function () { state.recapFilterStatus = sSel.value; renderRecapView(); });
    container.querySelectorAll('[data-recap-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openInspectionById(btn.getAttribute('data-recap-open'));
      });
    });
  }

  function exportCsv() {
    const activeItems = state.summaryItems.filter(function (it) {
      return state.showCancelled || it.statusAlur !== 'Dibatalkan';
    });
    if (activeItems.length === 0) {
      showBanner('info', 'Belum ada data inspeksi tersimpan untuk diekspor ke CSV.');
      return;
    }
    const headers = ['ID_Inspeksi', 'Tanggal', 'Minggu_Kal', 'No_Form', 'Bidang', 'No_Aktivitas', 'Lokasi', 'Status_Alur', 'Hasil', 'No_NCR', 'Status_NCR', 'Kontraktor', 'Pengawas'];
    const csvEscape = function (v) {
      const s = String(v === null || v === undefined ? '' : v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const lines = [headers.join(',')].concat(activeItems.map(function (it) {
      return [
        it.id, it.tanggal, it.mingguKal, it.noForm, it.bidang, it.noAktivitas,
        it.lokasi, it.statusAlur, it.hasil, it.noNcr, it.statusNcr, it.kontraktorNama, it.pengawasNama
      ].map(csvEscape).join(',');
    }));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'QC_Log_Jembatan_Gajah_Mada_' + todayIso() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ===== MODALS ===== */
  function openLoginModal() {
    const modal = el('loginModal');
    const errEl = el('loginError');
    if (!modal) return;
    state.lastFocusedBeforeModal = document.activeElement;
    if (errEl) {
      errEl.classList.add('is-hidden');
      errEl.textContent = '';
    }
    if (!state.configured && errEl) {
      errEl.textContent = 'Google Apps Script (QC_API_URL di config.js) belum dihubungkan. Ikuti panduan gas/SETUP_SPREADSHEET.md terlebih dahulu.';
      errEl.classList.remove('is-hidden');
    }
    el('loginPassword').value = '';
    modal.classList.remove('is-hidden');
    el('loginNama').focus();
  }

  function closeLoginModal() {
    const modal = el('loginModal');
    if (modal) modal.classList.add('is-hidden');
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
  }

  function openDialog(title, bodyHtml, actions) {
    const modal = el('dialogModal');
    if (!modal) return;
    state.lastFocusedBeforeModal = document.activeElement;
    el('dialogModalTitle').textContent = title;
    el('dialogModalBody').innerHTML = bodyHtml;
    const actWrap = el('dialogModalActions');
    actWrap.innerHTML = '';
    (actions || []).forEach(function (a) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.cls || 'btn-outline');
      b.textContent = a.label;
      b.addEventListener('click', a.onClick);
      actWrap.appendChild(b);
    });
    modal.classList.remove('is-hidden');
    const firstBtn = actWrap.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }

  function closeDialog() {
    const modal = el('dialogModal');
    if (modal) modal.classList.add('is-hidden');
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
  }

  function trapModalFocus(ev) {
    const dialog = el('dialogModal');
    const login = el('loginModal');
    const activeModal = (dialog && !dialog.classList.contains('is-hidden'))
      ? dialog
      : ((login && !login.classList.contains('is-hidden')) ? login : null);
    if (!activeModal) return;
    const focusables = Array.prototype.slice.call(
      activeModal.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')
    ).filter(function (node) {
      return node.offsetParent !== null && !node.classList.contains('is-hidden');
    });
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (ev.shiftKey) {
      if (document.activeElement === first || !activeModal.contains(document.activeElement)) {
        ev.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !activeModal.contains(document.activeElement)) {
      ev.preventDefault();
      first.focus();
    }
  }

  /* ===== GLOBAL EVENT BINDING ===== */
  function bindShellEvents() {
    el('btnOpenLogin').addEventListener('click', openLoginModal);
    el('btnCloseLogin').addEventListener('click', closeLoginModal);
    el('btnCancelLogin').addEventListener('click', closeLoginModal);
    el('btnCloseDialog').addEventListener('click', closeDialog);

    el('btnLogout').addEventListener('click', async function () {
      await API.logout(cfg);
      state.session = null;
      renderAuthBar();
      if (state.initialized) {
        renderFormSheet();
        showBanner('info', 'Anda telah keluar. Portal kembali ke Mode Baca (Tamu).');
      }
    });

    el('loginForm').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      const errEl = el('loginError');
      const btnSubmit = el('btnSubmitLogin');
      const roleEl = document.querySelector('input[name="loginRole"]:checked');
      const role = roleEl ? roleEl.value : 'KONTRAKTOR';
      const nama = String(el('loginNama').value || '').trim();
      const password = String(el('loginPassword').value || '');

      if (!state.configured) {
        errEl.textContent = 'QC_API_URL belum diatur di config.js. Silakan selesaikan setup Google Apps Script terlebih dahulu.';
        errEl.classList.remove('is-hidden');
        return;
      }
      if (!nama) {
        errEl.textContent = 'Nama lengkap pemeriksa wajib diisi.';
        errEl.classList.remove('is-hidden');
        return;
      }
      if (!password) {
        errEl.textContent = 'Password peran wajib diisi.';
        errEl.classList.remove('is-hidden');
        return;
      }

      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Memverifikasi...';
      errEl.classList.add('is-hidden');
      try {
        state.session = await API.login({ role: role, nama: nama, password: password }, cfg);
        closeLoginModal();
        renderAuthBar();
        if (state.initialized) {
          renderFormSheet();
          showBanner('success', 'Berhasil masuk sebagai ' + (role === 'KONTRAKTOR' ? 'KONTRAKTOR (QC Engineer)' : 'KONSULTAN PENGAWAS (Pengawas Lapangan)') + ' - ' + state.session.nama + '.');
        }
      } catch (err) {
        errEl.textContent = String((err && err.message) || 'Login gagal.');
        errEl.classList.remove('is-hidden');
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Masuk';
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (!el('loginModal').classList.contains('is-hidden')) closeLoginModal();
        if (!el('dialogModal').classList.contains('is-hidden')) closeDialog();
      } else if (ev.key === 'Tab') {
        trapModalFocus(ev);
      }
    });
  }

  function bindWorkspaceEvents() {
    el('btnRefreshWeather').addEventListener('click', function () {
      loadWeather(true);
    });
    el('btnToggleForecast').addEventListener('click', function () {
      state.forecastOpen = !state.forecastOpen;
      el('btnToggleForecast').setAttribute('aria-expanded', String(state.forecastOpen));
      renderWeather();
    });
    el('btnApplyWeather').addEventListener('click', applyWeatherToActiveForm);

    el('btnToggleRecap').addEventListener('click', function () {
      state.recapOpen = !state.recapOpen;
      updateRecapToggleUi();
      renderSidebar();
      renderFormSheet();
      updateApplyWeatherButton();
    });
    el('btnExportCsv').addEventListener('click', exportCsv);
    el('btnPrintTop').addEventListener('click', function () {
      if (state.recapOpen) {
        state.recapOpen = false;
        updateRecapToggleUi();
        renderFormSheet();
      }
      window.print();
    });

    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextBidang = btn.getAttribute('data-bidang');
        const visible = SCHEMA.FORMS.filter(function (f) { return nextBidang === 'ALL' || f.bidang === nextBidang; });
        const needsSwitch = visible.length > 0 && !visible.some(function (f) { return f.noForm === state.activeFormId; });
        const applyFilter = function () {
          document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          state.filterBidang = nextBidang;
          if (needsSwitch) {
            selectForm(visible[0].noForm);
          } else {
            renderSidebar();
          }
        };
        if (needsSwitch) guardUnsavedChanges(applyFilter);
        else applyFilter();
      });
    });

    el('formList').addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-form-id]');
      if (btn) {
        const targetForm = btn.getAttribute('data-form-id');
        guardUnsavedChanges(function () { selectForm(targetForm); });
      }
    });

    el('mobileFormSelect').addEventListener('change', function (ev) {
      const targetForm = ev.target.value;
      guardUnsavedChanges(function () { selectForm(targetForm); });
    });

    el('btnNewInspection').addEventListener('click', function () {
      guardUnsavedChanges(function () { startNewInspection(); });
    });

    el('chkShowCancelled').addEventListener('change', function (ev) {
      state.showCancelled = Boolean(ev.target.checked);
      renderHistoryList();
      updateExportCsvButton();
      if (state.recapOpen) renderRecapView();
    });

    el('historyList').addEventListener('click', function (ev) {
      const tpl = ev.target.closest('[data-open-template]');
      if (tpl) {
        guardUnsavedChanges(function () { selectForm(state.activeFormId); });
        return;
      }
      const btn = ev.target.closest('[data-inspection-id]');
      if (btn) {
        const targetId = btn.getAttribute('data-inspection-id');
        guardUnsavedChanges(function () { openInspectionById(targetId); });
      }
    });
  }

  function initShell() {
    if (state.shellInitialized) return;
    state.shellInitialized = true;
    state.configured = API.isConfigured(cfg);
    state.session = API.getSession();
    bindShellEvents();
    renderAuthBar();
  }

  function init() {
    initShell();
    if (state.initialized) return;
    state.initialized = true;

    const hashMatch = String(window.location.hash || '').match(/^#qc\/(QC-[A-Z]+-\d{2})/i);
    if (hashMatch && SCHEMA.getFormById(hashMatch[1].toUpperCase())) {
      state.activeFormId = hashMatch[1].toUpperCase();
    }

    state.activeRecord = createEmptyRecord(state.activeFormId);
    bindWorkspaceEvents();
    renderAuthBar();
    renderKpis();
    renderSidebar();
    renderFormSheet();
    loadWeather(false);
    loadSummary();
  }

  window.QC_APP = {
    initShell: initShell,
    init: init
  };
})();
