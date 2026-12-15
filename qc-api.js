(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QC_API = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SESSION_KEY = 'jgm_qc_session_v1';
  const DEFAULT_TIMEOUT_MS = 20000;

  class QcApiError extends Error {
    constructor(message, code, data) {
      super(message);
      this.name = 'QcApiError';
      this.code = code || 'API_ERROR';
      this.data = data || null;
    }
  }

  function getDefaultStorage() {
    try {
      return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
    } catch (_err) {
      return null;
    }
  }

  function isConfigured(cfg) {
    const url = String((cfg && cfg.QC_API_URL) || '').trim();
    return url.startsWith('https://') && url.length > 12;
  }

  function clearSession(storage) {
    const st = storage || getDefaultStorage();
    if (!st) return;
    try {
      st.removeItem(SESSION_KEY);
    } catch (_err) {}
  }

  function setSession(session, storage) {
    const st = storage || getDefaultStorage();
    if (!st) return;
    try {
      st.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (_err) {}
  }

  function getSession(storage) {
    const st = storage || getDefaultStorage();
    if (!st) return null;
    try {
      const raw = st.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.token || !parsed.role) {
        clearSession(st);
        return null;
      }
      if (parsed.expiresAt) {
        const expMs = Date.parse(parsed.expiresAt);
        if (Number.isFinite(expMs) && Date.now() >= expMs) {
          clearSession(st);
          return null;
        }
      }
      return parsed;
    } catch (_err) {
      clearSession(st);
      return null;
    }
  }

  async function requestWithTimeout(url, fetchOpts, opts) {
    const options = opts || {};
    const fetchFn = options.fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
    if (!fetchFn) {
      throw new QcApiError('Fetch API tidak tersedia.', 'NO_FETCH');
    }
    const timeoutMs = Number.isFinite(Number(options.timeoutMs)) ? Number(options.timeoutMs) : DEFAULT_TIMEOUT_MS;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timer = null;
    if (controller) {
      timer = setTimeout(function () {
        controller.abort();
      }, timeoutMs);
    }
    try {
      const merged = Object.assign({}, fetchOpts);
      if (controller) merged.signal = controller.signal;
      const response = await fetchFn(url, merged);
      if (!response || !response.ok) {
        const status = response ? response.status : 'NETWORK';
        throw new QcApiError('Server Spreadsheet mengembalikan HTTP ' + status, 'HTTP_ERROR', { status: status });
      }
      return await response.json();
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new QcApiError('Permintaan ke Google Spreadsheet melebihi batas waktu. Draft Anda masih aman, silakan coba lagi.', 'TIMEOUT');
      }
      if (err instanceof QcApiError) throw err;
      throw new QcApiError(String((err && err.message) || 'Gagal terhubung ke Google Spreadsheet.'), 'NETWORK_ERROR');
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchSummary(cfg, opts) {
    if (!isConfigured(cfg)) {
      throw new QcApiError('URL Google Apps Script belum dikonfigurasi.', 'NOT_CONFIGURED');
    }
    const sep = cfg.QC_API_URL.includes('?') ? '&' : '?';
    const url = cfg.QC_API_URL + sep + 'action=summary&_t=' + Date.now();
    const data = await requestWithTimeout(url, { method: 'GET' }, opts);
    if (!data || !data.ok) {
      throw new QcApiError((data && data.message) || 'Gagal memuat ringkasan inspeksi.', (data && data.code) || 'API_ERROR', data);
    }
    return data;
  }

  async function fetchDetail(id, cfg, opts) {
    if (!isConfigured(cfg)) {
      throw new QcApiError('URL Google Apps Script belum dikonfigurasi.', 'NOT_CONFIGURED');
    }
    const sep = cfg.QC_API_URL.includes('?') ? '&' : '?';
    const url = cfg.QC_API_URL + sep + 'action=detail&id=' + encodeURIComponent(String(id)) + '&_t=' + Date.now();
    const data = await requestWithTimeout(url, { method: 'GET' }, opts);
    if (!data || !data.ok) {
      throw new QcApiError((data && data.message) || 'Gagal memuat detail inspeksi.', (data && data.code) || 'API_ERROR', data);
    }
    return data;
  }

  async function postAction(action, payload, cfg, opts) {
    if (!isConfigured(cfg)) {
      throw new QcApiError('URL Google Apps Script belum dikonfigurasi.', 'NOT_CONFIGURED');
    }
    const options = opts || {};
    const storage = options.storage || getDefaultStorage();
    const session = getSession(storage);
    const body = Object.assign({}, payload || {}, { action: action });
    if (action !== 'login' && !body.token && session && session.token) {
      body.token = session.token;
    }

    const data = await requestWithTimeout(
      cfg.QC_API_URL,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body)
      },
      options
    );

    if (!data || !data.ok) {
      const code = (data && data.code) || 'API_ERROR';
      if (code === 'UNAUTHORIZED') {
        clearSession(storage);
      }
      throw new QcApiError((data && data.message) || 'Operasi gagal dijalankan.', code, data);
    }
    return data;
  }

  async function login(creds, cfg, opts) {
    const options = opts || {};
    const storage = options.storage || getDefaultStorage();
    const data = await postAction('login', {
      role: creds.role,
      nama: creds.nama,
      password: creds.password
    }, cfg, options);
    const session = {
      token: data.token,
      role: data.role,
      nama: data.nama,
      expiresAt: data.expiresAt
    };
    setSession(session, storage);
    return session;
  }

  async function logout(cfg, opts) {
    const options = opts || {};
    const storage = options.storage || getDefaultStorage();
    const session = getSession(storage);
    clearSession(storage);
    if (session && session.token && isConfigured(cfg)) {
      try {
        await postAction('logout', { token: session.token }, cfg, options);
      } catch (_ignore) {}
    }
  }

  return {
    QcApiError: QcApiError,
    isConfigured: isConfigured,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    fetchSummary: fetchSummary,
    fetchDetail: fetchDetail,
    postAction: postAction,
    login: login,
    logout: logout
  };
});
