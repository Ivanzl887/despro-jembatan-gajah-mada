(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QC_CALC = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TREMIE_VOL_PER_METER = 1.767;
  const BAUT_MIN_PRATARIK_KN = 247;
  const BAUT_MIN_SETS = 3;
  const TREMIE_MIN_EMBED_M = 2.0;
  const TREMIE_SLUMP_MIN = 175;
  const TREMIE_SLUMP_MAX = 225;

  function parseNum(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'number') {
      return Number.isFinite(val) ? val : null;
    }
    const str = String(val).trim();
    if (!str) return null;
    const normalized = str.replace(/\s+/g, '').replace(',', '.');
    const num = Number(normalized);
    return Number.isFinite(num) ? num : null;
  }

  function parseTimeMinutes(str) {
    if (!str) return null;
    const m = String(str).trim().match(/^(\d{1,2})[:.](\d{2})$/);
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  }

  function calcRitaseSummary(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const byTujuan = {
      'SY-1': { rit: 0, volume: 0 },
      'DA-1': { rit: 0, volume: 0 },
      'DA-2': { rit: 0, volume: 0 }
    };
    let totalRit = 0;
    let totalVolume = 0;

    list.forEach(function (r) {
      if (!r) return;
      const tujuan = String(r.tujuan || '').trim().toUpperCase();
      const vol = parseNum(r.volume);
      const hasContent = Boolean(tujuan || vol !== null || r.noPolisi || r.jam || r.asalSta);
      if (!hasContent) return;
      totalRit += 1;
      const v = vol !== null && vol > 0 ? vol : 0;
      totalVolume += v;
      if (byTujuan[tujuan]) {
        byTujuan[tujuan].rit += 1;
        byTujuan[tujuan].volume += v;
      }
    });

    return {
      totalRit: totalRit,
      totalVolume: totalVolume,
      byTujuan: byTujuan
    };
  }

  function evaluateSlumpRows(rows, minSlump, maxSlump) {
    const list = Array.isArray(rows) ? rows : [];
    const minVal = parseNum(minSlump);
    const maxVal = parseNum(maxSlump);
    let totalVolume = 0;
    let outOfRangeCount = 0;

    const evaluated = list.map(function (r) {
      const vol = parseNum(r && r.volume);
      const slump = parseNum(r && r.slump);
      if (vol !== null && vol > 0) totalVolume += vol;

      let slumpOk = null;
      if (slump !== null && minVal !== null && maxVal !== null) {
        slumpOk = slump >= minVal && slump <= maxVal;
        if (!slumpOk) outOfRangeCount += 1;
      }

      const tTiba = parseTimeMinutes(r && r.jamTiba);
      const tTuang = parseTimeMinutes(r && r.jamTuang);
      let tungguMenit = null;
      if (tTiba !== null && tTuang !== null) {
        tungguMenit = tTuang >= tTiba ? tTuang - tTiba : (24 * 60 - tTiba) + tTuang;
      }

      return Object.assign({}, r, {
        slumpOk: slumpOk,
        tungguMenit: tungguMenit
      });
    });

    return {
      rows: evaluated,
      totalVolume: totalVolume,
      outOfRangeCount: outOfRangeCount
    };
  }

  function evaluateBautPraRows(rows) {
    const list = Array.isArray(rows) ? rows : [];
    let failCount = 0;
    let filledSets = 0;

    const evaluated = list.map(function (r) {
      const p = parseNum(r && r.pratarik);
      let memenuhi = '';
      if (p !== null) {
        filledSets += 1;
        if (p >= BAUT_MIN_PRATARIK_KN) {
          memenuhi = 'Ya';
        } else {
          memenuhi = 'Tdk';
          failCount += 1;
        }
      }
      return Object.assign({}, r, { memenuhi: memenuhi });
    });

    return {
      rows: evaluated,
      filledSets: filledSets,
      failCount: failCount,
      belowMinSets: filledSets > 0 && filledSets < BAUT_MIN_SETS
    };
  }

  function calcBautSambunganSummary(rows) {
    const list = Array.isArray(rows) ? rows : [];
    let totalBaut = 0;
    let totalDitolak = 0;
    list.forEach(function (r) {
      const jb = parseNum(r && r.jumlahBaut);
      const dt = parseNum(r && r.bautDitolak);
      if (jb !== null && jb > 0) totalBaut += jb;
      if (dt !== null && dt > 0) totalDitolak += dt;
    });
    return {
      totalBaut: totalBaut,
      totalDitolak: totalDitolak
    };
  }

  function evaluateTremieRows(rows, plannedLengthM) {
    const list = Array.isArray(rows) ? rows : [];
    const lengthVal = parseNum(plannedLengthM);
    const theoreticalVolume = lengthVal !== null && lengthVal > 0
      ? Number((lengthVal * TREMIE_VOL_PER_METER).toFixed(3))
      : null;

    let cumulative = 0;
    let tremieShallowCount = 0;
    let slumpOutCount = 0;
    let hasVolumeEntry = false;

    const evaluated = list.map(function (r) {
      const vol = parseNum(r && r.volume);
      if (vol !== null && vol > 0) {
        cumulative = Number((cumulative + vol).toFixed(3));
        hasVolumeEntry = true;
      }
      const embed = parseNum(r && r.tremieTerbenam);
      const slump = parseNum(r && r.slump);
      const tremieOk = embed === null ? null : embed >= TREMIE_MIN_EMBED_M;
      const slumpOk = slump === null ? null : (slump >= TREMIE_SLUMP_MIN && slump <= TREMIE_SLUMP_MAX);
      if (tremieOk === false) tremieShallowCount += 1;
      if (slumpOk === false) slumpOutCount += 1;

      return Object.assign({}, r, {
        kumulatif: hasVolumeEntry ? cumulative : null,
        tremieOk: tremieOk,
        slumpOk: slumpOk
      });
    });

    const volumeShortfall = hasVolumeEntry && theoreticalVolume !== null && cumulative < theoreticalVolume;

    return {
      rows: evaluated,
      cumulativeVolume: cumulative,
      theoreticalVolume: theoreticalVolume,
      volumeShortfall: volumeShortfall,
      tremieShallowCount: tremieShallowCount,
      slumpOutCount: slumpOutCount
    };
  }

  function evaluatePitRows(rows) {
    const list = Array.isArray(rows) ? rows : [];
    let testedCount = 0;
    let damagedCount = 0;

    const evaluated = list.map(function (r) {
      const bta = parseNum(r && r.bta);
      let btaKategori = '';
      let saranKlasifikasi = '';
      if (bta !== null) {
        testedCount += 1;
        if (bta >= 100) {
          btaKategori = 'Utuh';
          saranKlasifikasi = 'undamaged';
        } else if (bta >= 80) {
          btaKategori = 'Sedikit rusak';
          saranKlasifikasi = 'damaged';
        } else if (bta >= 60) {
          btaKategori = 'Rusak';
          saranKlasifikasi = 'damaged';
        } else {
          btaKategori = 'Putus';
          saranKlasifikasi = 'damaged';
        }
      }
      const efektif = (r && r.klasifikasi) || saranKlasifikasi;
      if (efektif === 'damaged') damagedCount += 1;

      return Object.assign({}, r, {
        btaKategori: btaKategori,
        saranKlasifikasi: saranKlasifikasi
      });
    });

    return {
      rows: evaluated,
      testedCount: testedCount,
      damagedCount: damagedCount
    };
  }

  function evaluateKonusPasirRows(rows) {
    const list = Array.isArray(rows) ? rows : [];
    let passCount = 0;
    let failCount = 0;

    const evaluated = list.map(function (r) {
      const lap = parseNum(r && r.ydLapangan);
      const maks = parseNum(r && r.ydMaks);
      const syarat = parseNum(r && r.syarat);

      let kepadatan = null;
      let lulus = '';
      if (lap !== null && maks !== null && maks > 0) {
        kepadatan = Number(((lap / maks) * 100).toFixed(2));
        if (syarat !== null) {
          if (kepadatan >= syarat) {
            lulus = 'Ya';
            passCount += 1;
          } else {
            lulus = 'Tdk';
            failCount += 1;
          }
        }
      }

      return Object.assign({}, r, {
        kepadatan: kepadatan,
        lulus: lulus
      });
    });

    return {
      rows: evaluated,
      passCount: passCount,
      failCount: failCount
    };
  }

  function evaluateInspectionWarnings(formDef, inspection) {
    const warnings = [];
    if (!formDef || !inspection) return warnings;

    const checklist = inspection.checklist || {};
    let kontraktorTdk = 0;
    let pengawasTdk = 0;
    let holdPointTdk = 0;

    formDef.groups.forEach(function (g) {
      g.items.forEach(function (it) {
        const entry = checklist[it.code] || {};
        if (entry.kontraktorStatus === 'Tdk') {
          kontraktorTdk += 1;
          if (it.isHoldPoint) holdPointTdk += 1;
        }
        if (entry.pengawasStatus === 'Tdk') {
          pengawasTdk += 1;
          if (it.isHoldPoint) holdPointTdk += 1;
        }
      });
    });

    if (kontraktorTdk > 0) {
      warnings.push('Terdapat ' + kontraktorTdk + ' butir bertanda Tdk pada kolom Kontraktor.');
    }
    if (pengawasTdk > 0) {
      warnings.push('Terdapat ' + pengawasTdk + ' butir bertanda Tdk pada kolom Konsultan Pengawas.');
    }
    if (holdPointTdk > 0) {
      warnings.push('Terdapat butir Hold Point (H) bertanda Tdk. Pekerjaan berikutnya tidak boleh lanjut sebelum perbaikan disetujui.');
    }
    if (inspection.holdPointDiajukan === 'Ya') {
      warnings.push('Hold Point (H) aktif: pastikan pengajuan ke Konsultan Pengawas dilakukan minimal 24 jam sebelum pelaksanaan.');
    }

    const sub = inspection.subtables || {};
    const meta = inspection.metadata || {};

    if (formDef.noForm === 'QC-STR-02' && Array.isArray(sub.Log_Slump)) {
      const s = evaluateSlumpRows(sub.Log_Slump, meta.slumpMin, meta.slumpMax);
      if (s.outOfRangeCount > 0) {
        warnings.push('Log Slump: ' + s.outOfRangeCount + ' truk memiliki nilai slump di luar rentang desain.');
      }
    }
    if (formDef.noForm === 'QC-STR-04' && Array.isArray(sub.Log_Baut_Pra)) {
      const b = evaluateBautPraRows(sub.Log_Baut_Pra);
      if (b.failCount > 0) {
        warnings.push('Verifikasi Baut Pra-Pemasangan: ' + b.failCount + ' set memiliki pratarik di bawah 247 kN.');
      }
      if (b.belowMinSets) {
        warnings.push('Verifikasi Baut Pra-Pemasangan: baru tercatat ' + b.filledSets + ' set (syarat minimal 3 set per kombinasi per hari).');
      }
    }
    if (formDef.noForm === 'QC-GEO-01' && Array.isArray(sub.Log_Tremie)) {
      const t = evaluateTremieRows(sub.Log_Tremie, meta.panjangRencana || 13);
      if (t.tremieShallowCount > 0) {
        warnings.push('Catatan Tremie: ' + t.tremieShallowCount + ' baris memiliki kedalaman tremie terbenam < 2 m.');
      }
      if (t.slumpOutCount > 0) {
        warnings.push('Catatan Tremie: ' + t.slumpOutCount + ' baris memiliki slump di luar 175-225 mm.');
      }
      if (t.volumeShortfall) {
        warnings.push('Volume beton kumulatif (' + t.cumulativeVolume + ' m3) masih di bawah volume teoretis (' + t.theoreticalVolume + ' m3).');
      }
    }
    if (formDef.noForm === 'QC-GEO-02' && Array.isArray(sub.Log_PIT_16)) {
      const p = evaluatePitRows(sub.Log_PIT_16);
      if (p.damagedCount > 0) {
        warnings.push('Hasil Uji PIT: terdapat ' + p.damagedCount + ' tiang berstatus damaged/anomali (wajib investigasi coring dan evaluasi Konsultan Perencana).');
      }
    }
    if (formDef.noForm === 'QC-GEO-03' && Array.isArray(sub.Log_Konus_Pasir)) {
      const k = evaluateKonusPasirRows(sub.Log_Konus_Pasir);
      if (k.failCount > 0) {
        warnings.push('Uji Kepadatan Konus Pasir: ' + k.failCount + ' titik tidak memenuhi syarat kepadatan minimum.');
      }
    }

    return warnings;
  }

  function mergeKeteranganForPrint(ketKontraktor, ketPengawas) {
    const k = String(ketKontraktor || '').trim();
    const p = String(ketPengawas || '').trim();
    if (k && p) return 'K: ' + k + ' | P: ' + p;
    if (k) return 'K: ' + k;
    if (p) return 'P: ' + p;
    return '';
  }

  return {
    TREMIE_VOL_PER_METER: TREMIE_VOL_PER_METER,
    BAUT_MIN_PRATARIK_KN: BAUT_MIN_PRATARIK_KN,
    BAUT_MIN_SETS: BAUT_MIN_SETS,
    parseNum: parseNum,
    calcRitaseSummary: calcRitaseSummary,
    evaluateSlumpRows: evaluateSlumpRows,
    evaluateBautPraRows: evaluateBautPraRows,
    calcBautSambunganSummary: calcBautSambunganSummary,
    evaluateTremieRows: evaluateTremieRows,
    evaluatePitRows: evaluatePitRows,
    evaluateKonusPasirRows: evaluateKonusPasirRows,
    evaluateInspectionWarnings: evaluateInspectionWarnings,
    mergeKeteranganForPrint: mergeKeteranganForPrint
  };
});
