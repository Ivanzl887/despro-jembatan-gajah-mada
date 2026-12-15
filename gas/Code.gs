/**
 * Backend Google Apps Script Web App untuk Tab Quality Control
 * Portal Web Pembangunan Jembatan Gajah Mada Banyuwangi
 *
 * PENTING: Jangan pernah menuliskan password asli di dalam file ini.
 * Jalankan menu "QC Portal > 2. Atur Password Peran" di Google Sheets,
 * atau panggil setRolePasswords(passKontraktor, passPengawas) langsung
 * dari konsol Apps Script tanpa menyimpannya ke repositori GitHub.
 */

var SESSION_TTL_SECONDS = 21600; // 6 jam (batas maksimum CacheService)
var BIDANG_BY_FORM = {
  'QC-MK-01': 'MK',
  'QC-MK-02': 'MK',
  'QC-MK-03': 'MK',
  'QC-STR-01': 'Struktur',
  'QC-STR-02': 'Struktur',
  'QC-STR-03': 'Struktur',
  'QC-STR-04': 'Struktur',
  'QC-GEO-01': 'Geotek',
  'QC-GEO-02': 'Geotek',
  'QC-GEO-03': 'Geotek'
};

var SHEET_SCHEMAS = {
  QC_Inspeksi: [
    'ID_Inspeksi', 'Tanggal', 'Jam', 'Minggu_Kal', 'No_Form', 'Bidang',
    'No_Aktivitas', 'Lokasi', 'Metadata_JSON', 'Cuaca_Snapshot_JSON',
    'Status_Alur', 'Hold_Point_Diajukan', 'Ref_Inspeksi_ID', 'Ref_NCR',
    'Hasil', 'No_NCR', 'Status_NCR', 'Catatan_Kontraktor', 'Catatan_Pengawas',
    'Kontraktor_Nama', 'Kontraktor_Waktu', 'Pengawas_Nama', 'Pengawas_Waktu',
    'Version', 'Updated_By', 'Updated_At'
  ],
  QC_Checklist_Detail: [
    'ID_Inspeksi', 'No_Form', 'Kode_Butir',
    'Kontraktor_Status', 'Keterangan_Kontraktor',
    'Pengawas_Status', 'Keterangan_Pengawas', 'Updated_At'
  ],
  Log_Ritase: [
    'ID_Inspeksi', 'No_Baris', 'Jam', 'No_Polisi', 'Asal_STA', 'Tujuan',
    'Jenis_Material', 'Volume_m3_Lepas', 'Paraf_Keluar', 'Paraf_Tujuan'
  ],
  Log_Slump: [
    'ID_Inspeksi', 'No_Baris', 'No_Truk', 'Jam_Tiba', 'Jam_Tuang',
    'Volume_m3', 'Slump_mm', 'Suhu_C', 'Benda_Uji', 'Paraf'
  ],
  Log_Baut_Pra: [
    'ID_Inspeksi', 'Set_Ke', 'Lot', 'Panjang_mm', 'Rotasi_Torsi',
    'Pratarik_kN', 'Memenuhi_247kN', 'Paraf'
  ],
  Log_Baut_Sambungan: [
    'ID_Inspeksi', 'Row_ID', 'No_Baris', 'Buhul_Batang', 'Jumlah_Baut',
    'Snug_Tight_Jam', 'Kencang_Akhir_Jam', 'Tanda_Lengkap', 'Baut_Ditolak',
    'Paraf_Kontraktor', 'Paraf_Pengawas'
  ],
  Log_Tremie: [
    'ID_Inspeksi', 'Truk_Ke', 'Jam', 'Volume_m3', 'Kumulatif_m3',
    'Elevasi_Beton_m', 'Panjang_Tremie_m', 'Tremie_Terbenam_m', 'Slump_mm'
  ],
  Log_PIT_16: [
    'ID_Inspeksi', 'No_Baris', 'Jembatan', 'No_Pile', 'Tanggal_Uji',
    'Konsistensi_Tanah', 'Panjang_Pile_m', 'Diameter_m',
    'Pantulan_Gelombang_m', 'BTA_Persen', 'Klasifikasi', 'Keterangan'
  ],
  Log_Konus_Pasir: [
    'ID_Inspeksi', 'No_Baris', 'Lokasi_STA', 'Lapis_Ke', 'Kadar_Air_Persen',
    'Yd_Lapangan', 'Yd_Maks', 'Kepadatan_Persen', 'Syarat_Persen', 'Lulus'
  ],
  QC_Audit_Log: [
    'Timestamp', 'ID_Inspeksi', 'No_Form', 'Peran', 'Nama_Pengguna',
    'Aksi', 'Ringkasan_Perubahan'
  ]
};

var SUBTABLE_MAPPINGS = {
  Log_Ritase: [
    { col: 'Jam', field: 'jam' },
    { col: 'No_Polisi', field: 'noPolisi' },
    { col: 'Asal_STA', field: 'asalSta' },
    { col: 'Tujuan', field: 'tujuan' },
    { col: 'Jenis_Material', field: 'jenisMaterial' },
    { col: 'Volume_m3_Lepas', field: 'volume' },
    { col: 'Paraf_Keluar', field: 'parafKeluar' },
    { col: 'Paraf_Tujuan', field: 'parafTujuan' }
  ],
  Log_Slump: [
    { col: 'No_Truk', field: 'noTruk' },
    { col: 'Jam_Tiba', field: 'jamTiba' },
    { col: 'Jam_Tuang', field: 'jamTuang' },
    { col: 'Volume_m3', field: 'volume' },
    { col: 'Slump_mm', field: 'slump' },
    { col: 'Suhu_C', field: 'suhu' },
    { col: 'Benda_Uji', field: 'bendaUji' },
    { col: 'Paraf', field: 'paraf' }
  ],
  Log_Baut_Pra: [
    { col: 'Lot', field: 'lot' },
    { col: 'Panjang_mm', field: 'panjang' },
    { col: 'Rotasi_Torsi', field: 'rotasiTorsi' },
    { col: 'Pratarik_kN', field: 'pratarik' },
    { col: 'Memenuhi_247kN', field: 'memenuhi' },
    { col: 'Paraf', field: 'paraf' }
  ],
  Log_Baut_Sambungan: [
    { col: 'Row_ID', field: 'rowId' },
    { col: 'No_Baris', field: 'noBaris' },
    { col: 'Buhul_Batang', field: 'buhulBatang' },
    { col: 'Jumlah_Baut', field: 'jumlahBaut' },
    { col: 'Snug_Tight_Jam', field: 'snugTightJam' },
    { col: 'Kencang_Akhir_Jam', field: 'kencangAkhirJam' },
    { col: 'Tanda_Lengkap', field: 'tandaLengkap' },
    { col: 'Baut_Ditolak', field: 'bautDitolak' },
    { col: 'Paraf_Kontraktor', field: 'parafKontraktor' },
    { col: 'Paraf_Pengawas', field: 'parafPengawas' }
  ],
  Log_Tremie: [
    { col: 'Jam', field: 'jam' },
    { col: 'Volume_m3', field: 'volume' },
    { col: 'Kumulatif_m3', field: 'kumulatif' },
    { col: 'Elevasi_Beton_m', field: 'elevasiBeton' },
    { col: 'Panjang_Tremie_m', field: 'panjangTremie' },
    { col: 'Tremie_Terbenam_m', field: 'tremieTerbenam' },
    { col: 'Slump_mm', field: 'slump' }
  ],
  Log_PIT_16: [
    { col: 'Jembatan', field: 'jembatan' },
    { col: 'No_Pile', field: 'noPile' },
    { col: 'Tanggal_Uji', field: 'tanggalUji' },
    { col: 'Konsistensi_Tanah', field: 'konsistensiTanah' },
    { col: 'Panjang_Pile_m', field: 'panjangPile' },
    { col: 'Diameter_m', field: 'diameter' },
    { col: 'Pantulan_Gelombang_m', field: 'pantulanGelombang' },
    { col: 'BTA_Persen', field: 'bta' },
    { col: 'Klasifikasi', field: 'klasifikasi' },
    { col: 'Keterangan', field: 'keterangan' }
  ],
  Log_Konus_Pasir: [
    { col: 'Lokasi_STA', field: 'lokasiSta' },
    { col: 'Lapis_Ke', field: 'lapisKe' },
    { col: 'Kadar_Air_Persen', field: 'kadarAir' },
    { col: 'Yd_Lapangan', field: 'ydLapangan' },
    { col: 'Yd_Maks', field: 'ydMaks' },
    { col: 'Kepadatan_Persen', field: 'kepadatan' },
    { col: 'Syarat_Persen', field: 'syarat' },
    { col: 'Lulus', field: 'lulus' }
  ]
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('QC Portal')
    .addItem('1. Buat / Periksa 10 Tab Spreadsheet', 'setupSpreadsheet')
    .addItem('2. Atur Password Kontraktor & Pengawas', 'promptSetRolePasswords')
    .addToUi();
}

function setupSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var names = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < names.length; i += 1) {
    var name = names[i];
    var headers = SHEET_SCHEMAS[name];
    var sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
    }
    if (sh.getLastRow() === 0) {
      sh.appendRow(headers);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#1A1F1D')
        .setFontColor('#F1F2EE');
    }
  }
  return { ok: true, tabs: names };
}

function promptSetRolePasswords() {
  var ui = SpreadsheetApp.getUi();
  var resK = ui.prompt('Password KONTRAKTOR (QC Engineer)', 'Masukkan password baru untuk Kontraktor (minimal 6 karakter):', ui.ButtonSet.OK_CANCEL);
  if (resK.getSelectedButton() !== ui.Button.OK) return;
  var passK = String(resK.getResponseText() || '').trim();

  var resP = ui.prompt('Password KONSULTAN PENGAWAS (Pengawas Lapangan)', 'Masukkan password baru untuk Konsultan Pengawas (minimal 6 karakter, berbeda dari Kontraktor):', ui.ButtonSet.OK_CANCEL);
  if (resP.getSelectedButton() !== ui.Button.OK) return;
  var passP = String(resP.getResponseText() || '').trim();

  if (passK.length < 6 || passP.length < 6) {
    ui.alert('Password minimal 6 karakter.');
    return;
  }
  if (passK === passP) {
    ui.alert('Password Kontraktor dan Konsultan Pengawas harus berbeda.');
    return;
  }
  setRolePasswords(passK, passP);
  ui.alert('Password kedua peran berhasil di-hash (SHA-256 + salt) dan disimpan aman di Script Properties.');
}

function setRolePasswords(passKontraktor, passPengawas) {
  if (!passKontraktor || !passPengawas) {
    throw new Error('Password Kontraktor dan Konsultan Pengawas wajib diisi.');
  }
  var salt = Utilities.getUuid();
  var props = PropertiesService.getScriptProperties();
  props.setProperties({
    AUTH_SALT: salt,
    HASH_KONTRAKTOR: hashPassword_(salt, String(passKontraktor)),
    HASH_PENGAWAS: hashPassword_(salt, String(passPengawas))
  });
  return { ok: true };
}

function hashPassword_(salt, plain) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + ':' + String(plain),
    Utilities.Charset.UTF_8
  );
  var hex = '';
  for (var i = 0; i < digest.length; i += 1) {
    var v = (digest[i] < 0 ? digest[i] + 256 : digest[i]).toString(16);
    hex += (v.length === 1 ? '0' : '') + v;
  }
  return hex;
}

function safeEqual_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i += 1) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheetOrFail_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    setupSpreadsheet();
    sh = ss.getSheetByName(name);
  }
  return sh;
}

var TIME_COLUMNS = {
  Jam: true,
  Jam_Tiba: true,
  Jam_Tuang: true,
  Snug_Tight_Jam: true,
  Kencang_Akhir_Jam: true
};

var DATE_COLUMNS = {
  Tanggal: true,
  Tanggal_Uji: true
};

function pad2_(n) {
  return (n < 10 ? '0' : '') + String(n);
}

function normalizeCellValue_(val, colName) {
  if (val === undefined || val === null) return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    if (typeof Utilities !== 'undefined' && typeof Utilities.formatDate === 'function') {
      if (TIME_COLUMNS[colName] || val.getUTCFullYear() <= 1900) {
        return Utilities.formatDate(val, 'Asia/Jakarta', 'HH:mm');
      }
      if (DATE_COLUMNS[colName]) {
        return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
      }
      return val.toISOString();
    }
    var wibMs = val.getTime() + 7 * 3600 * 1000;
    var wib = new Date(wibMs);
    if (TIME_COLUMNS[colName] || val.getUTCFullYear() <= 1900) {
      return pad2_(wib.getUTCHours()) + ':' + pad2_(wib.getUTCMinutes());
    }
    if (DATE_COLUMNS[colName]) {
      return wib.getUTCFullYear() + '-' + pad2_(wib.getUTCMonth() + 1) + '-' + pad2_(wib.getUTCDate());
    }
    return val.toISOString();
  }
  return val;
}

function writeRowAsPlainText_(sh, rowIndex, values) {
  var range = sh.getRange(rowIndex, 1, 1, values.length);
  if (typeof range.setNumberFormat === 'function') {
    range.setNumberFormat('@');
  }
  range.setValues([values]);
}

function appendRowAsPlainText_(sh, values) {
  var nextRow = sh.getLastRow() + 1;
  writeRowAsPlainText_(sh, nextRow, values);
}

function readTableObjects_(sheetName) {
  var sh = getSheetOrFail_(sheetName);
  var lastRow = sh.getLastRow();
  var headers = SHEET_SCHEMAS[sheetName];
  if (lastRow <= 1) return [];
  var values = sh.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i += 1) {
    var row = values[i];
    if (!row[0] && row[0] !== 0) continue;
    var obj = { _rowIndex: i + 2 };
    for (var j = 0; j < headers.length; j += 1) {
      var colName = headers[j];
      obj[colName] = normalizeCellValue_(row[j], colName);
    }
    out.push(obj);
  }
  return out;
}

function parseJsonSafe_(str, fallback) {
  if (!str) return fallback;
  if (typeof str === 'object') return str;
  try {
    return JSON.parse(String(str));
  } catch (_err) {
    return fallback;
  }
}

function rowToInspectionDto_(row) {
  return {
    id: String(row.ID_Inspeksi || ''),
    tanggal: String(row.Tanggal || ''),
    jam: String(row.Jam || ''),
    mingguKal: row.Minggu_Kal === '' ? '' : Number(row.Minggu_Kal),
    noForm: String(row.No_Form || ''),
    bidang: String(row.Bidang || ''),
    noAktivitas: row.No_Aktivitas === '' ? '' : Number(row.No_Aktivitas),
    lokasi: String(row.Lokasi || ''),
    metadata: parseJsonSafe_(row.Metadata_JSON, {}),
    cuacaSnapshot: parseJsonSafe_(row.Cuaca_Snapshot_JSON, null),
    statusAlur: String(row.Status_Alur || 'Draft Kontraktor'),
    holdPointDiajukan: String(row.Hold_Point_Diajukan || 'Tidak'),
    refInspeksiId: String(row.Ref_Inspeksi_ID || ''),
    refNcr: String(row.Ref_NCR || ''),
    hasil: String(row.Hasil || ''),
    noNcr: String(row.No_NCR || ''),
    statusNcr: String(row.Status_NCR || ''),
    catatanKontraktor: String(row.Catatan_Kontraktor || ''),
    catatanPengawas: String(row.Catatan_Pengawas || ''),
    kontraktorNama: String(row.Kontraktor_Nama || ''),
    kontraktorWaktu: String(row.Kontraktor_Waktu || ''),
    pengawasNama: String(row.Pengawas_Nama || ''),
    pengawasWaktu: String(row.Pengawas_Waktu || ''),
    version: Number(row.Version || 1),
    updatedBy: String(row.Updated_By || ''),
    updatedAt: String(row.Updated_At || '')
  };
}

function inspectionDtoToRow_(dto) {
  return [
    dto.id,
    dto.tanggal || '',
    dto.jam || '',
    dto.mingguKal === '' || dto.mingguKal === null || dto.mingguKal === undefined ? '' : Number(dto.mingguKal),
    dto.noForm || '',
    dto.bidang || BIDANG_BY_FORM[dto.noForm] || '',
    dto.noAktivitas === '' || dto.noAktivitas === null || dto.noAktivitas === undefined ? '' : Number(dto.noAktivitas),
    dto.lokasi || '',
    JSON.stringify(dto.metadata || {}),
    dto.cuacaSnapshot ? JSON.stringify(dto.cuacaSnapshot) : '',
    dto.statusAlur || 'Draft Kontraktor',
    dto.holdPointDiajukan === 'Ya' ? 'Ya' : 'Tidak',
    dto.refInspeksiId || '',
    dto.refNcr || '',
    dto.hasil || '',
    dto.noNcr || '',
    dto.statusNcr || '',
    dto.catatanKontraktor || '',
    dto.catatanPengawas || '',
    dto.kontraktorNama || '',
    dto.kontraktorWaktu || '',
    dto.pengawasNama || '',
    dto.pengawasWaktu || '',
    Number(dto.version || 1),
    dto.updatedBy || '',
    dto.updatedAt || ''
  ];
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'summary');
    if (action === 'summary') {
      return jsonOut_(handleSummary_());
    }
    if (action === 'detail') {
      var id = String(params.id || '').trim();
      if (!id) return jsonOut_({ ok: false, code: 'VALIDATION_ERROR', message: 'Parameter id wajib diisi.' });
      return jsonOut_(handleDetail_(id));
    }
    return jsonOut_({ ok: false, code: 'UNKNOWN_ACTION', message: 'Aksi GET tidak dikenal.' });
  } catch (err) {
    return jsonOut_({ ok: false, code: 'SERVER_ERROR', message: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = parseJsonSafe_(raw, null);
    if (!body || typeof body !== 'object') {
      return jsonOut_({ ok: false, code: 'INVALID_JSON', message: 'Payload JSON tidak valid.' });
    }
    var action = String(body.action || '');
    if (action === 'login') {
      return jsonOut_(handleLogin_(body));
    }
    if (action === 'logout') {
      return jsonOut_(handleLogout_(body));
    }

    var session = requireSession_(body.token);
    if (!session) {
      return jsonOut_({ ok: false, code: 'UNAUTHORIZED', message: 'Sesi login tidak valid atau telah kedaluwarsa. Silakan masuk kembali.' });
    }

    lock.waitLock(15000);
    locked = true;

    if (action === 'save_contractor') {
      return jsonOut_(handleSaveContractor_(session, body));
    }
    if (action === 'cancel_draft') {
      return jsonOut_(handleCancelDraft_(session, body));
    }
    if (action === 'save_supervisor') {
      return jsonOut_(handleSaveSupervisor_(session, body));
    }
    if (action === 'close_ncr') {
      return jsonOut_(handleCloseNcr_(session, body));
    }
    return jsonOut_({ ok: false, code: 'UNKNOWN_ACTION', message: 'Aksi POST tidak dikenal.' });
  } catch (err) {
    return jsonOut_({ ok: false, code: 'SERVER_ERROR', message: String(err && err.message ? err.message : err) });
  } finally {
    if (locked) {
      try { lock.releaseLock(); } catch (_ignore) {}
    }
  }
}

function handleLogin_(body) {
  var role = String(body.role || '').trim().toUpperCase();
  var nama = String(body.nama || '').trim();
  var password = String(body.password || '');
  if (role !== 'KONTRAKTOR' && role !== 'KONSULTAN_PENGAWAS') {
    return { ok: false, code: 'VALIDATION_ERROR', message: 'Peran tidak valid.' };
  }
  if (!nama) {
    return { ok: false, code: 'VALIDATION_ERROR', message: 'Nama pemeriksa wajib diisi.' };
  }
  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('AUTH_SALT');
  var expectedHash = role === 'KONTRAKTOR'
    ? props.getProperty('HASH_KONTRAKTOR')
    : props.getProperty('HASH_PENGAWAS');

  if (!salt || !expectedHash) {
    return { ok: false, code: 'NOT_CONFIGURED', message: 'Password peran belum dikonfigurasi di Google Apps Script.' };
  }
  var actualHash = hashPassword_(salt, password);
  if (!safeEqual_(actualHash, expectedHash)) {
    return { ok: false, code: 'INVALID_CREDENTIALS', message: 'Password untuk peran ' + role + ' tidak sesuai.' };
  }
  var token = Utilities.getUuid();
  var now = Date.now();
  var expiresAt = new Date(now + SESSION_TTL_SECONDS * 1000).toISOString();
  var sessionObj = {
    role: role,
    nama: nama,
    loginAt: new Date(now).toISOString(),
    expiresAt: expiresAt
  };
  CacheService.getScriptCache().put('SESSION_' + token, JSON.stringify(sessionObj), SESSION_TTL_SECONDS);
  return {
    ok: true,
    token: token,
    role: role,
    nama: nama,
    expiresAt: expiresAt
  };
}

function handleLogout_(body) {
  var token = String((body && body.token) || '').trim();
  if (token) {
    CacheService.getScriptCache().remove('SESSION_' + token);
  }
  return { ok: true };
}

function requireSession_(token) {
  var t = String(token || '').trim();
  if (!t) return null;
  var raw = CacheService.getScriptCache().get('SESSION_' + t);
  if (!raw) return null;
  return parseJsonSafe_(raw, null);
}

function handleSummary_() {
  var rows = readTableObjects_('QC_Inspeksi');
  var items = [];
  var inspeksiAktif = 0;
  var menungguPengawas = 0;
  var ncrTerbuka = 0;

  for (var i = 0; i < rows.length; i += 1) {
    var dto = rowToInspectionDto_(rows[i]);
    if (dto.statusAlur !== 'Dibatalkan') {
      inspeksiAktif += 1;
      if (dto.statusAlur === 'Menunggu Pengawas') menungguPengawas += 1;
      if (dto.hasil === 'Ditolak' && dto.statusNcr === 'Terbuka') ncrTerbuka += 1;
    }
    items.push({
      id: dto.id,
      tanggal: dto.tanggal,
      jam: dto.jam,
      mingguKal: dto.mingguKal,
      noForm: dto.noForm,
      bidang: dto.bidang,
      noAktivitas: dto.noAktivitas,
      lokasi: dto.lokasi,
      statusAlur: dto.statusAlur,
      holdPointDiajukan: dto.holdPointDiajukan,
      refInspeksiId: dto.refInspeksiId,
      refNcr: dto.refNcr,
      hasil: dto.hasil,
      noNcr: dto.noNcr,
      statusNcr: dto.statusNcr,
      kontraktorNama: dto.kontraktorNama,
      pengawasNama: dto.pengawasNama,
      version: dto.version,
      updatedAt: dto.updatedAt
    });
  }

  items.sort(function (a, b) {
    return String(b.updatedAt || b.tanggal).localeCompare(String(a.updatedAt || a.tanggal));
  });

  return {
    ok: true,
    kpi: {
      totalForm: 10,
      totalButir: 166,
      inspeksiAktif: inspeksiAktif,
      menungguPengawas: menungguPengawas,
      ncrTerbuka: ncrTerbuka
    },
    items: items
  };
}

function handleDetail_(id) {
  var rows = readTableObjects_('QC_Inspeksi');
  var found = null;
  for (var i = 0; i < rows.length; i += 1) {
    if (String(rows[i].ID_Inspeksi) === id) {
      found = rows[i];
      break;
    }
  }
  if (!found) {
    return { ok: false, code: 'NOT_FOUND', message: 'Inspeksi ' + id + ' tidak ditemukan.' };
  }
  var inspection = rowToInspectionDto_(found);

  var checklistRows = readTableObjects_('QC_Checklist_Detail');
  var checklist = {};
  for (var c = 0; c < checklistRows.length; c += 1) {
    if (String(checklistRows[c].ID_Inspeksi) === id) {
      var code = String(checklistRows[c].Kode_Butir);
      checklist[code] = {
        kontraktorStatus: String(checklistRows[c].Kontraktor_Status || ''),
        keteranganKontraktor: String(checklistRows[c].Keterangan_Kontraktor || ''),
        pengawasStatus: String(checklistRows[c].Pengawas_Status || ''),
        keteranganPengawas: String(checklistRows[c].Keterangan_Pengawas || '')
      };
    }
  }

  var subtables = {};
  var subNames = Object.keys(SUBTABLE_MAPPINGS);
  for (var s = 0; s < subNames.length; s += 1) {
    var tabName = subNames[s];
    var subRows = readTableObjects_(tabName);
    var mapped = [];
    for (var r = 0; r < subRows.length; r += 1) {
      if (String(subRows[r].ID_Inspeksi) !== id) continue;
      var rec = {};
      var cols = SUBTABLE_MAPPINGS[tabName];
      for (var k = 0; k < cols.length; k += 1) {
        rec[cols[k].field] = String(subRows[r][cols[k].col] === undefined ? '' : subRows[r][cols[k].col]);
      }
      mapped.push(rec);
    }
    if (mapped.length > 0) {
      subtables[tabName] = mapped;
    }
  }

  var auditRows = readTableObjects_('QC_Audit_Log');
  var auditLogs = [];
  for (var a = auditRows.length - 1; a >= 0 && auditLogs.length < 10; a -= 1) {
    if (String(auditRows[a].ID_Inspeksi) === id) {
      auditLogs.push({
        timestamp: String(auditRows[a].Timestamp || ''),
        peran: String(auditRows[a].Peran || ''),
        nama: String(auditRows[a].Nama_Pengguna || ''),
        aksi: String(auditRows[a].Aksi || ''),
        ringkasan: String(auditRows[a].Ringkasan_Perubahan || '')
      });
    }
  }

  return {
    ok: true,
    inspection: inspection,
    checklist: checklist,
    subtables: subtables,
    auditLogs: auditLogs
  };
}

function generateInspectionId_(tanggalStr, existingRows) {
  var datePart = String(tanggalStr || new Date().toISOString().slice(0, 10)).replace(/[^0-9]/g, '').slice(0, 8);
  if (datePart.length !== 8) {
    datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  }
  var prefix = 'INSP-' + datePart + '-';
  var maxSeq = 0;
  for (var i = 0; i < existingRows.length; i += 1) {
    var id = String(existingRows[i].ID_Inspeksi || '');
    if (id.indexOf(prefix) === 0) {
      var seq = Number(id.slice(prefix.length));
      if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  var next = String(maxSeq + 1);
  while (next.length < 3) next = '0' + next;
  return prefix + next;
}

function appendAudit_(id, noForm, session, aksi, ringkasan) {
  var sh = getSheetOrFail_('QC_Audit_Log');
  sh.appendRow([
    new Date().toISOString(),
    id,
    noForm,
    session.role,
    session.nama,
    aksi,
    ringkasan
  ]);
}

function handleSaveContractor_(session, body) {
  if (session.role !== 'KONTRAKTOR') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya peran KONTRAKTOR yang dapat menyimpan isian Kontraktor.' };
  }
  var mode = String(body.mode || 'draft');
  if (mode !== 'draft' && mode !== 'submit') {
    return { ok: false, code: 'VALIDATION_ERROR', message: 'Mode simpan Kontraktor tidak valid.' };
  }
  var inp = body.inspection || {};
  var noForm = String(inp.noForm || '').trim();
  if (!BIDANG_BY_FORM[noForm]) {
    return { ok: false, code: 'VALIDATION_ERROR', message: 'Nomor form QC tidak valid.' };
  }

  var nowIso = new Date().toISOString();
  var shMain = getSheetOrFail_('QC_Inspeksi');
  var allMain = readTableObjects_('QC_Inspeksi');
  var existing = null;
  var inputId = String(inp.id || '').trim();

  if (inputId) {
    for (var i = 0; i < allMain.length; i += 1) {
      if (String(allMain[i].ID_Inspeksi) === inputId) {
        existing = allMain[i];
        break;
      }
    }
    if (!existing) {
      return { ok: false, code: 'NOT_FOUND', message: 'Inspeksi tidak ditemukan.' };
    }
    var curDto = rowToInspectionDto_(existing);
    if (curDto.noForm !== noForm) {
      return { ok: false, code: 'VALIDATION_ERROR', message: 'Nomor form inspeksi yang sudah ada tidak dapat diganti.' };
    }
    if (curDto.statusAlur !== 'Draft Kontraktor') {
      return { ok: false, code: 'FORBIDDEN', message: 'Inspeksi berstatus "' + curDto.statusAlur + '" tidak dapat diubah oleh Kontraktor.' };
    }
    if (Number(inp.version) !== curDto.version) {
      return { ok: false, code: 'CONFLICT', message: 'Data telah berubah di perangkat lain.', latest: handleDetail_(inputId) };
    }
  }

  var id = inputId || generateInspectionId_(inp.tanggal, allMain);
  var subtablesPayload = body.subtables || {};

  // Validasi penguncian Row_ID yang sudah memiliki Paraf_Pengawas pada Log_Baut_Sambungan
  if (existing && subtablesPayload.Log_Baut_Sambungan !== undefined) {
    var lockCheck = validateAndMergeBautSambunganContractor_(id, subtablesPayload.Log_Baut_Sambungan);
    if (!lockCheck.ok) {
      return lockCheck;
    }
    subtablesPayload = Object.assign({}, subtablesPayload, { Log_Baut_Sambungan: lockCheck.rows });
  } else if (subtablesPayload.Log_Baut_Sambungan !== undefined) {
    subtablesPayload = Object.assign({}, subtablesPayload, {
      Log_Baut_Sambungan: sanitizeNewBautSambunganRows_(subtablesPayload.Log_Baut_Sambungan)
    });
  }

  var nextStatus = mode === 'submit' ? 'Menunggu Pengawas' : 'Draft Kontraktor';
  var baseDto = existing ? rowToInspectionDto_(existing) : {
    id: id,
    hasil: '',
    noNcr: '',
    statusNcr: '',
    catatanPengawas: '',
    pengawasNama: '',
    pengawasWaktu: '',
    version: 0
  };

  // Hanya field milik Kontraktor yang diperbarui; field Pengawas tetap dari baseDto
  var nextDto = {
    id: id,
    tanggal: String(inp.tanggal || baseDto.tanggal || nowIso.slice(0, 10)),
    jam: String(inp.jam !== undefined ? inp.jam : (baseDto.jam || '')),
    mingguKal: inp.mingguKal !== undefined ? inp.mingguKal : baseDto.mingguKal,
    noForm: noForm,
    bidang: BIDANG_BY_FORM[noForm],
    noAktivitas: inp.noAktivitas !== undefined ? inp.noAktivitas : baseDto.noAktivitas,
    lokasi: String(inp.lokasi !== undefined ? inp.lokasi : (baseDto.lokasi || '')),
    metadata: inp.metadata !== undefined ? inp.metadata : (baseDto.metadata || {}),
    cuacaSnapshot: inp.cuacaSnapshot !== undefined ? inp.cuacaSnapshot : baseDto.cuacaSnapshot,
    statusAlur: nextStatus,
    holdPointDiajukan: inp.holdPointDiajukan === 'Ya' ? 'Ya' : 'Tidak',
    refInspeksiId: String(inp.refInspeksiId !== undefined ? inp.refInspeksiId : (baseDto.refInspeksiId || '')),
    refNcr: String(inp.refNcr !== undefined ? inp.refNcr : (baseDto.refNcr || '')),
    hasil: baseDto.hasil,
    noNcr: baseDto.noNcr,
    statusNcr: baseDto.statusNcr,
    catatanKontraktor: String(inp.catatanKontraktor !== undefined ? inp.catatanKontraktor : (baseDto.catatanKontraktor || '')),
    catatanPengawas: baseDto.catatanPengawas,
    kontraktorNama: session.nama,
    kontraktorWaktu: nowIso,
    pengawasNama: baseDto.pengawasNama,
    pengawasWaktu: baseDto.pengawasWaktu,
    version: baseDto.version + 1,
    updatedBy: 'KONTRAKTOR:' + session.nama,
    updatedAt: nowIso
  };

  var rowValues = inspectionDtoToRow_(nextDto);
  if (existing) {
    writeRowAsPlainText_(shMain, existing._rowIndex, rowValues);
  } else {
    appendRowAsPlainText_(shMain, rowValues);
  }

  if (body.checklist && typeof body.checklist === 'object') {
    upsertChecklistForRole_(id, noForm, 'KONTRAKTOR', body.checklist, nowIso);
  }

  var subKeys = Object.keys(subtablesPayload);
  for (var s = 0; s < subKeys.length; s += 1) {
    var subName = subKeys[s];
    if (!SUBTABLE_MAPPINGS[subName]) continue;
    replaceSubtableRows_(subName, id, subtablesPayload[subName]);
  }

  var aksi = !existing ? 'CREATE' : (mode === 'submit' ? 'SUBMIT_KONTRAKTOR' : 'SAVE_DRAFT');
  appendAudit_(id, noForm, session, aksi, 'Status -> ' + nextStatus + ' (v' + nextDto.version + ')');

  return {
    ok: true,
    id: id,
    version: nextDto.version,
    statusAlur: nextStatus
  };
}

function sanitizeNewBautSambunganRows_(rows) {
  var list = Array.isArray(rows) ? rows : [];
  return list.map(function (r, idx) {
    return Object.assign({}, r, {
      rowId: String((r && r.rowId) || ('ROW-' + Utilities.getUuid().slice(0, 8))),
      noBaris: String(idx + 1),
      parafPengawas: ''
    });
  });
}

function validateAndMergeBautSambunganContractor_(id, incomingRows) {
  var existingRows = readTableObjects_('Log_Baut_Sambungan').filter(function (r) {
    return String(r.ID_Inspeksi) === id;
  });
  var existingById = {};
  var lockedOrder = [];
  for (var i = 0; i < existingRows.length; i += 1) {
    var rid = String(existingRows[i].Row_ID || '');
    existingById[rid] = existingRows[i];
    if (String(existingRows[i].Paraf_Pengawas || '').trim() !== '') {
      lockedOrder.push(rid);
    }
  }

  var list = Array.isArray(incomingRows) ? incomingRows : [];
  var seenIds = {};
  var incomingLockedOrder = [];
  var merged = [];
  var lockedComparePairs = [
    ['buhulBatang', 'Buhul_Batang'],
    ['jumlahBaut', 'Jumlah_Baut'],
    ['snugTightJam', 'Snug_Tight_Jam'],
    ['kencangAkhirJam', 'Kencang_Akhir_Jam'],
    ['tandaLengkap', 'Tanda_Lengkap'],
    ['bautDitolak', 'Baut_Ditolak'],
    ['parafKontraktor', 'Paraf_Kontraktor']
  ];

  for (var j = 0; j < list.length; j += 1) {
    var item = list[j] || {};
    var rid2 = String(item.rowId || ('ROW-' + Utilities.getUuid().slice(0, 8)));
    if (seenIds[rid2]) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Row_ID sambungan baut duplikat (' + rid2 + ') tidak diperbolehkan.'
      };
    }
    seenIds[rid2] = true;
    var prev = existingById[rid2];
    var isLocked = Boolean(prev && String(prev.Paraf_Pengawas || '').trim() !== '');
    if (isLocked) {
      incomingLockedOrder.push(rid2);
      for (var p = 0; p < lockedComparePairs.length; p += 1) {
        var fName = lockedComparePairs[p][0];
        var cName = lockedComparePairs[p][1];
        if (String(item[fName] !== undefined ? item[fName] : '') !== String(prev[cName] || '')) {
          return {
            ok: false,
            code: 'LOCKED_ROW',
            message: 'Baris sambungan baut (' + rid2 + ') sudah diparaf Konsultan Pengawas sehingga isinya terkunci.'
          };
        }
      }
    }
    merged.push(Object.assign({}, item, {
      rowId: rid2,
      noBaris: String(j + 1),
      parafPengawas: prev ? String(prev.Paraf_Pengawas || '') : ''
    }));
  }

  for (var k = 0; k < lockedOrder.length; k += 1) {
    if (!seenIds[lockedOrder[k]]) {
      return {
        ok: false,
        code: 'LOCKED_ROW',
        message: 'Baris sambungan baut (' + lockedOrder[k] + ') sudah diparaf Konsultan Pengawas sehingga tidak boleh dihapus.'
      };
    }
    if (incomingLockedOrder[k] !== lockedOrder[k]) {
      return {
        ok: false,
        code: 'LOCKED_ROW',
        message: 'Urutan baris sambungan baut yang sudah diparaf Konsultan Pengawas tidak boleh diubah.'
      };
    }
  }
  return { ok: true, rows: merged };
}

function handleCancelDraft_(session, body) {
  if (session.role !== 'KONTRAKTOR') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya Kontraktor yang dapat membatalkan draft.' };
  }
  var id = String(body.id || '').trim();
  var allMain = readTableObjects_('QC_Inspeksi');
  var existing = null;
  for (var i = 0; i < allMain.length; i += 1) {
    if (String(allMain[i].ID_Inspeksi) === id) {
      existing = allMain[i];
      break;
    }
  }
  if (!existing) return { ok: false, code: 'NOT_FOUND', message: 'Inspeksi tidak ditemukan.' };
  var dto = rowToInspectionDto_(existing);
  if (dto.statusAlur !== 'Draft Kontraktor') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya inspeksi berstatus Draft Kontraktor yang dapat dibatalkan.' };
  }
  if (Number(body.version) !== dto.version) {
    return { ok: false, code: 'CONFLICT', message: 'Data telah berubah di perangkat lain.', latest: handleDetail_(id) };
  }
  var nowIso = new Date().toISOString();
  dto.statusAlur = 'Dibatalkan';
  dto.version += 1;
  dto.updatedBy = 'KONTRAKTOR:' + session.nama;
  dto.updatedAt = nowIso;

  var shMain = getSheetOrFail_('QC_Inspeksi');
  var rowVals = inspectionDtoToRow_(dto);
  shMain.getRange(existing._rowIndex, 1, 1, rowVals.length).setValues([rowVals]);
  appendAudit_(id, dto.noForm, session, 'CANCEL_DRAFT', String(body.reason || 'Draft dibatalkan'));
  return { ok: true, id: id, version: dto.version, statusAlur: 'Dibatalkan' };
}

function handleSaveSupervisor_(session, body) {
  if (session.role !== 'KONSULTAN_PENGAWAS') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya peran KONSULTAN PENGAWAS yang dapat melakukan verifikasi.' };
  }
  var mode = String(body.mode || 'progress');
  if (mode !== 'progress' && mode !== 'return_to_draft' && mode !== 'finalize') {
    return { ok: false, code: 'VALIDATION_ERROR', message: 'Mode verifikasi tidak valid.' };
  }
  var id = String(body.id || '').trim();
  var allMain = readTableObjects_('QC_Inspeksi');
  var existing = null;
  for (var i = 0; i < allMain.length; i += 1) {
    if (String(allMain[i].ID_Inspeksi) === id) {
      existing = allMain[i];
      break;
    }
  }
  if (!existing) return { ok: false, code: 'NOT_FOUND', message: 'Inspeksi tidak ditemukan.' };

  var dto = rowToInspectionDto_(existing);
  if (dto.statusAlur !== 'Menunggu Pengawas') {
    return { ok: false, code: 'FORBIDDEN', message: 'Inspeksi berstatus "' + dto.statusAlur + '" tidak sedang menunggu verifikasi Pengawas.' };
  }
  if (Number(body.version) !== dto.version) {
    return { ok: false, code: 'CONFLICT', message: 'Data telah berubah di perangkat lain.', latest: handleDetail_(id) };
  }

  var nowIso = new Date().toISOString();
  if (body.catatanPengawas !== undefined) {
    dto.catatanPengawas = String(body.catatanPengawas || '');
  }
  dto.pengawasNama = session.nama;
  dto.pengawasWaktu = nowIso;

  var aksi = 'SAVE_PROGRESS_PENGAWAS';
  var ringkasan = 'Simpan progres verifikasi';

  if (mode === 'return_to_draft') {
    dto.statusAlur = 'Draft Kontraktor';
    aksi = 'RETURN_TO_DRAFT';
    ringkasan = 'Dikembalikan ke Kontraktor untuk koreksi';
  } else if (mode === 'finalize') {
    var hasil = String(body.hasil || '').trim();
    if (hasil !== 'Diterima' && hasil !== 'Diterima dengan catatan' && hasil !== 'Ditolak') {
      return { ok: false, code: 'VALIDATION_ERROR', message: 'Hasil pemeriksaan wajib dipilih (Diterima, Diterima dengan catatan, atau Ditolak).' };
    }
    var noNcr = String(body.noNcr || '').trim();
    if (hasil === 'Ditolak' && !noNcr) {
      return { ok: false, code: 'VALIDATION_ERROR', message: 'Nomor NCR wajib diisi jika hasil pemeriksaan Ditolak.' };
    }
    dto.hasil = hasil;
    dto.noNcr = hasil === 'Ditolak' ? noNcr : '';
    dto.statusNcr = hasil === 'Ditolak' ? 'Terbuka' : '';
    dto.statusAlur = 'Selesai Diverifikasi';
    aksi = 'FINALIZE_PENGAWAS';
    ringkasan = 'Disahkan: ' + hasil + (dto.noNcr ? ' (' + dto.noNcr + ')' : '');
  }

  dto.version += 1;
  dto.updatedBy = 'KONSULTAN_PENGAWAS:' + session.nama;
  dto.updatedAt = nowIso;

  var shMain = getSheetOrFail_('QC_Inspeksi');
  var rowVals = inspectionDtoToRow_(dto);
  shMain.getRange(existing._rowIndex, 1, 1, rowVals.length).setValues([rowVals]);

  if (body.checklist && typeof body.checklist === 'object') {
    upsertChecklistForRole_(id, dto.noForm, 'KONSULTAN_PENGAWAS', body.checklist, nowIso);
  }
  if (body.bautParafPengawas && typeof body.bautParafPengawas === 'object') {
    updateBautParafPengawas_(id, body.bautParafPengawas);
  }

  appendAudit_(id, dto.noForm, session, aksi, ringkasan);
  return {
    ok: true,
    id: id,
    version: dto.version,
    statusAlur: dto.statusAlur,
    hasil: dto.hasil,
    noNcr: dto.noNcr,
    statusNcr: dto.statusNcr
  };
}

function handleCloseNcr_(session, body) {
  if (session.role !== 'KONSULTAN_PENGAWAS') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya Konsultan Pengawas yang dapat menutup NCR.' };
  }
  var id = String(body.id || '').trim();
  var allMain = readTableObjects_('QC_Inspeksi');
  var existing = null;
  for (var i = 0; i < allMain.length; i += 1) {
    if (String(allMain[i].ID_Inspeksi) === id) {
      existing = allMain[i];
      break;
    }
  }
  if (!existing) return { ok: false, code: 'NOT_FOUND', message: 'Inspeksi tidak ditemukan.' };
  var dto = rowToInspectionDto_(existing);
  if (dto.statusAlur !== 'Selesai Diverifikasi' || dto.hasil !== 'Ditolak' || dto.statusNcr !== 'Terbuka') {
    return { ok: false, code: 'FORBIDDEN', message: 'Hanya NCR terbuka pada inspeksi Ditolak yang dapat ditutup.' };
  }
  if (Number(body.version) !== dto.version) {
    return { ok: false, code: 'CONFLICT', message: 'Data telah berubah di perangkat lain.', latest: handleDetail_(id) };
  }

  var nowIso = new Date().toISOString();
  dto.statusNcr = 'Ditutup';
  var closeNote = String(body.note || '').trim();
  if (closeNote) {
    dto.catatanPengawas = (dto.catatanPengawas ? dto.catatanPengawas + '\n' : '') + '[Tutup NCR ' + nowIso.slice(0, 10) + ']: ' + closeNote;
  }
  dto.version += 1;
  dto.updatedBy = 'KONSULTAN_PENGAWAS:' + session.nama;
  dto.updatedAt = nowIso;

  var shMain = getSheetOrFail_('QC_Inspeksi');
  var rowVals = inspectionDtoToRow_(dto);
  shMain.getRange(existing._rowIndex, 1, 1, rowVals.length).setValues([rowVals]);
  appendAudit_(id, dto.noForm, session, 'CLOSE_NCR', 'NCR ' + dto.noNcr + ' ditutup. ' + closeNote);
  return {
    ok: true,
    id: id,
    version: dto.version,
    statusNcr: 'Ditutup'
  };
}

function upsertChecklistForRole_(id, noForm, role, checklistMap, nowIso) {
  var sh = getSheetOrFail_('QC_Checklist_Detail');
  var existing = readTableObjects_('QC_Checklist_Detail');
  var byCode = {};
  for (var i = 0; i < existing.length; i += 1) {
    if (String(existing[i].ID_Inspeksi) === id) {
      byCode[String(existing[i].Kode_Butir)] = existing[i];
    }
  }

  var codes = Object.keys(checklistMap);
  for (var j = 0; j < codes.length; j += 1) {
    var code = codes[j];
    var entry = checklistMap[code] || {};
    var prev = byCode[code];

    var kStatus = prev ? String(prev.Kontraktor_Status || '') : '';
    var kKet = prev ? String(prev.Keterangan_Kontraktor || '') : '';
    var pStatus = prev ? String(prev.Pengawas_Status || '') : '';
    var pKet = prev ? String(prev.Keterangan_Pengawas || '') : '';

    if (role === 'KONTRAKTOR') {
      if (entry.kontraktorStatus !== undefined) {
        var ks = String(entry.kontraktorStatus || '');
        kStatus = (ks === 'Ya' || ks === 'Tdk') ? ks : '';
      }
      if (entry.keteranganKontraktor !== undefined) {
        kKet = String(entry.keteranganKontraktor || '');
      }
    } else if (role === 'KONSULTAN_PENGAWAS') {
      if (entry.pengawasStatus !== undefined) {
        var ps = String(entry.pengawasStatus || '');
        pStatus = (ps === 'Ya' || ps === 'Tdk') ? ps : '';
      }
      if (entry.keteranganPengawas !== undefined) {
        pKet = String(entry.keteranganPengawas || '');
      }
    }

    var rowVals = [id, noForm, code, kStatus, kKet, pStatus, pKet, nowIso];
    if (prev) {
      sh.getRange(prev._rowIndex, 1, 1, rowVals.length).setValues([rowVals]);
    } else if (kStatus || kKet || pStatus || pKet) {
      sh.appendRow(rowVals);
    }
  }
}

function replaceSubtableRows_(sheetName, id, rows) {
  var sh = getSheetOrFail_(sheetName);
  var existing = readTableObjects_(sheetName);
  for (var i = existing.length - 1; i >= 0; i -= 1) {
    if (String(existing[i].ID_Inspeksi) === id) {
      sh.deleteRow(existing[i]._rowIndex);
    }
  }
  var list = Array.isArray(rows) ? rows : [];
  var headers = SHEET_SCHEMAS[sheetName];
  var cols = SUBTABLE_MAPPINGS[sheetName];

  for (var r = 0; r < list.length; r += 1) {
    var rec = list[r] || {};
    var out = [];
    for (var h = 0; h < headers.length; h += 1) {
      var colName = headers[h];
      if (colName === 'ID_Inspeksi') {
        out.push(id);
      } else if (colName === 'No_Baris' || colName === 'Set_Ke' || colName === 'Truk_Ke') {
        out.push(r + 1);
      } else {
        var mapEntry = null;
        for (var m = 0; m < cols.length; m += 1) {
          if (cols[m].col === colName) {
            mapEntry = cols[m];
            break;
          }
        }
        out.push(mapEntry && rec[mapEntry.field] !== undefined ? rec[mapEntry.field] : '');
      }
    }
    appendRowAsPlainText_(sh, out);
  }
}

function updateBautParafPengawas_(id, parafByRowId) {
  var sh = getSheetOrFail_('Log_Baut_Sambungan');
  var existing = readTableObjects_('Log_Baut_Sambungan');
  var headers = SHEET_SCHEMAS.Log_Baut_Sambungan;
  var parafColIndex = headers.indexOf('Paraf_Pengawas') + 1;
  for (var i = 0; i < existing.length; i += 1) {
    if (String(existing[i].ID_Inspeksi) !== id) continue;
    var rid = String(existing[i].Row_ID || '');
    if (Object.prototype.hasOwnProperty.call(parafByRowId, rid)) {
      sh.getRange(existing[i]._rowIndex, parafColIndex, 1, 1).setValues([[String(parafByRowId[rid] || '')]]);
    }
  }
}
