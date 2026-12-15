(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QC_WEATHER = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEFAULT_LAT = -8.3650;
  const DEFAULT_LON = 114.1460;
  const DEFAULT_WIND_LIMIT = 10.0;
  const DEFAULT_RAIN_ALERT = 0.2;
  const DEFAULT_CACHE_MS = 600000;

  let _cache = { key: '', timestamp: 0, data: null };

  const WMO_LABELS = {
    0: 'Cerah',
    1: 'Cerah berawan',
    2: 'Berawan sebagian',
    3: 'Mendung',
    45: 'Berkabut',
    48: 'Kabut tebal',
    51: 'Gerimis ringan',
    53: 'Gerimis sedang',
    55: 'Gerimis lebat',
    56: 'Gerimis dingin ringan',
    57: 'Gerimis dingin lebat',
    61: 'Hujan ringan',
    63: 'Hujan sedang',
    65: 'Hujan lebat',
    66: 'Hujan dingin ringan',
    67: 'Hujan dingin lebat',
    71: 'Presipitasi ringan',
    73: 'Presipitasi sedang',
    75: 'Presipitasi lebat',
    77: 'Butiran es',
    80: 'Hujan lokal ringan',
    81: 'Hujan lokal sedang',
    82: 'Hujan lokal deras',
    85: 'Hujan intensif ringan',
    86: 'Hujan intensif lebat',
    95: 'Badai petir',
    96: 'Badai petir disertai es',
    99: 'Badai petir lebat'
  };

  function buildOpenMeteoUrl(lat, lon) {
    const la = Number.isFinite(Number(lat)) ? Number(lat) : DEFAULT_LAT;
    const lo = Number.isFinite(Number(lon)) ? Number(lon) : DEFAULT_LON;
    const params = [
      'latitude=' + encodeURIComponent(String(la)),
      'longitude=' + encodeURIComponent(String(lo)),
      'timezone=Asia%2FJakarta',
      'wind_speed_unit=ms',
      'forecast_days=2',
      'current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m',
      'hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m'
    ];
    return 'https://api.open-meteo.com/v1/forecast?' + params.join('&');
  }

  function mapWmoToCondition(code) {
    const c = Number(code);
    const label = WMO_LABELS[c] || 'Tidak diketahui';
    if (c === 0 || c === 1) {
      return { formCuaca: 'Cerah', label: label };
    }
    if (c === 2 || c === 3 || c === 45 || c === 48) {
      return { formCuaca: 'Mendung', label: label };
    }
    if (Number.isFinite(c) && c >= 51) {
      return { formCuaca: 'Hujan', label: label };
    }
    return { formCuaca: 'Mendung', label: label };
  }

  function degreesToCompass(deg) {
    if (deg === null || deg === undefined || !Number.isFinite(Number(deg))) {
      return '-';
    }
    const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
    const norm = ((Number(deg) % 360) + 360) % 360;
    const idx = Math.round(norm / 45) % 8;
    return dirs[idx];
  }

  function toNumOrNull(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function normalizeWeatherPayload(rawJson, config) {
    const cfg = config || {};
    const cur = (rawJson && rawJson.current) || {};
    const hourly = (rawJson && rawJson.hourly) || {};
    const windLimit = Number.isFinite(Number(cfg.WIND_LIMIT_MS)) ? Number(cfg.WIND_LIMIT_MS) : DEFAULT_WIND_LIMIT;
    const rainAlert = Number.isFinite(Number(cfg.RAIN_ALERT_MM)) ? Number(cfg.RAIN_ALERT_MM) : DEFAULT_RAIN_ALERT;

    const mapped = mapWmoToCondition(cur.weather_code);
    const tempC = toNumOrNull(cur.temperature_2m);
    const humidityPct = toNumOrNull(cur.relative_humidity_2m);
    const rainMm = toNumOrNull(cur.precipitation !== undefined ? cur.precipitation : cur.rain);
    const windMs = toNumOrNull(cur.wind_speed_10m);
    const gustMs = toNumOrNull(cur.wind_gusts_10m);
    const windDeg = toNumOrNull(cur.wind_direction_10m);

    const times = Array.isArray(hourly.time) ? hourly.time : [];
    const curHourKey = typeof cur.time === 'string' ? cur.time.slice(0, 13) : '';
    let startIdx = times.findIndex(function (t) { return typeof t === 'string' && t.slice(0, 13) >= curHourKey; });
    if (startIdx < 0) startIdx = 0;

    let rainProbPct = null;
    if (Array.isArray(hourly.precipitation_probability) && times.length > startIdx) {
      rainProbPct = toNumOrNull(hourly.precipitation_probability[startIdx]);
    }

    const forecast3h = [];
    let lastPickedMs = null;
    for (let i = startIdx; i < times.length && forecast3h.length < 8; i += 1) {
      const ts = times[i];
      const tsMs = Date.parse(ts);
      if (lastPickedMs !== null && Number.isFinite(tsMs) && (tsMs - lastPickedMs) < (3 * 3600 * 1000 - 60000)) {
        continue;
      }
      if (Number.isFinite(tsMs)) {
        lastPickedMs = tsMs;
      }
      const fMap = mapWmoToCondition(hourly.weather_code ? hourly.weather_code[i] : 2);
      forecast3h.push({
        time: ts,
        jamLabel: typeof ts === 'string' ? ts.slice(11, 16) : '',
        tanggalLabel: typeof ts === 'string' ? ts.slice(5, 10) : '',
        formCuaca: fMap.formCuaca,
        kondisiLabel: fMap.label,
        tempC: hourly.temperature_2m ? toNumOrNull(hourly.temperature_2m[i]) : null,
        rainProbPct: hourly.precipitation_probability ? toNumOrNull(hourly.precipitation_probability[i]) : null,
        rainMm: hourly.precipitation ? toNumOrNull(hourly.precipitation[i]) : null,
        windMs: hourly.wind_speed_10m ? toNumOrNull(hourly.wind_speed_10m[i]) : null,
        gustMs: hourly.wind_gusts_10m ? toNumOrNull(hourly.wind_gusts_10m[i]) : null
      });
    }

    const effectiveWind = Math.max(windMs !== null ? windMs : 0, gustMs !== null ? gustMs : 0);
    const craneOk = effectiveWind < windLimit;
    const isRaining = (rainMm !== null && rainMm >= rainAlert) || mapped.formCuaca === 'Hujan';
    const highRainChance = rainProbPct !== null && rainProbPct >= 70;
    const concreteOk = !isRaining && !highRainChance;

    return {
      source: 'Open-Meteo',
      fetchedAt: cur.time || new Date().toISOString(),
      locationLabel: cfg.WEATHER_LOCATION_LABEL || 'Sungai Kalisetail, Kec. Genteng, Banyuwangi',
      windLimitMs: windLimit,
      rainAlertMm: rainAlert,
      current: {
        formCuaca: mapped.formCuaca,
        kondisiLabel: mapped.label,
        weatherCode: toNumOrNull(cur.weather_code),
        tempC: tempC,
        humidityPct: humidityPct,
        rainMm: rainMm !== null ? rainMm : 0,
        rainProbPct: rainProbPct,
        windMs: windMs,
        gustMs: gustMs,
        windDeg: windDeg,
        windDirLabel: degreesToCompass(windDeg)
      },
      advisories: {
        craneOk: craneOk,
        craneLabel: craneOk
          ? 'Aman (< ' + windLimit + ' m/detik)'
          : 'Waspada / Tahan angkat (>= ' + windLimit + ' m/detik)',
        concreteOk: concreteOk,
        concreteLabel: concreteOk
          ? 'Aman untuk pengecoran'
          : (isRaining ? 'Hujan aktif: siapkan terpal / evaluasi cor' : 'Peluang hujan tinggi (>= 70%): siapkan terpal')
      },
      forecast3h: forecast3h
    };
  }

  function extractWeatherForForm(normalizedWeather, noForm) {
    if (!normalizedWeather || !normalizedWeather.current) return null;
    const c = normalizedWeather.current;
    return {
      noForm: noForm || '',
      cuaca: c.formCuaca,
      anginMs: c.windMs !== null ? String(c.windMs) : '',
      snapshot: {
        sumber: normalizedWeather.source || 'Open-Meteo',
        waktu: normalizedWeather.fetchedAt,
        lokasi: normalizedWeather.locationLabel,
        cuaca: c.formCuaca,
        kondisiLabel: c.kondisiLabel,
        hujanMm: c.rainMm,
        peluangHujanPct: c.rainProbPct,
        anginMs: c.windMs,
        hembusanMs: c.gustMs,
        arahAngin: c.windDirLabel,
        suhuC: c.tempC,
        kelembapanPct: c.humidityPct
      }
    };
  }

  async function fetchLiveWeather(config, opts) {
    const cfg = config || {};
    const options = opts || {};
    const fetchFn = options.fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
    if (!fetchFn) {
      throw new Error('Fetch API tidak tersedia di lingkungan ini.');
    }
    const lat = Number.isFinite(Number(cfg.WEATHER_LAT)) ? Number(cfg.WEATHER_LAT) : DEFAULT_LAT;
    const lon = Number.isFinite(Number(cfg.WEATHER_LON)) ? Number(cfg.WEATHER_LON) : DEFAULT_LON;
    const cacheMs = Number.isFinite(Number(cfg.WEATHER_CACHE_MS)) ? Number(cfg.WEATHER_CACHE_MS) : DEFAULT_CACHE_MS;
    const key = lat + ',' + lon;
    const now = Date.now();

    if (!options.forceRefresh && _cache.data && _cache.key === key && (now - _cache.timestamp) < cacheMs) {
      return _cache.data;
    }

    const url = buildOpenMeteoUrl(lat, lon);
    const response = await fetchFn(url, { method: 'GET' });
    if (!response || !response.ok) {
      const st = response ? response.status : 'NETWORK';
      throw new Error('Gagal memuat cuaca Open-Meteo (HTTP ' + st + ')');
    }
    const raw = await response.json();
    const normalized = normalizeWeatherPayload(raw, cfg);
    _cache = { key: key, timestamp: now, data: normalized };
    return normalized;
  }

  function _clearCache() {
    _cache = { key: '', timestamp: 0, data: null };
  }

  return {
    buildOpenMeteoUrl: buildOpenMeteoUrl,
    mapWmoToCondition: mapWmoToCondition,
    degreesToCompass: degreesToCompass,
    normalizeWeatherPayload: normalizeWeatherPayload,
    extractWeatherForForm: extractWeatherForForm,
    fetchLiveWeather: fetchLiveWeather,
    _clearCache: _clearCache
  };
});
