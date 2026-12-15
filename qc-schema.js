(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QC_SCHEMA = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROJECT_HEADER = {
    proyek: 'PEMBANGUNAN JEMBATAN GAJAH MADA BANYUWANGI',
    subjudul: 'Jembatan rangka busur baja bentang 56 m, lebar 16 m - Sungai Kalisetail, Kecamatan Genteng',
    perencana: 'Kelompok Desain Proyek D1 Teknik Sipil Unej',
    catatanUmum: 'Form dicetak A4, diisi rangkap dua (Kontraktor dan Konsultan Pengawas), dan disimpan sebagai rekaman mutu. Titik pemeriksaan H (hold point) diajukan paling lambat 24 jam sebelumnya. Butir yang ditolak dicatat sebagai NCR.'
  };

  const PIT_DEFAULT_ROWS = [
    { noBaris: 1, jembatan: 'GM-A1', noPile: 'A1-01', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 2, jembatan: 'GM-A1', noPile: 'A1-02', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 3, jembatan: 'GM-A1', noPile: 'A1-03', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 4, jembatan: 'GM-A1', noPile: 'A1-04', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 5, jembatan: 'GM-A1', noPile: 'A1-05', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 6, jembatan: 'GM-A1', noPile: 'A1-06', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 7, jembatan: 'GM-A1', noPile: 'A1-07', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 8, jembatan: 'GM-A1', noPile: 'A1-08', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 9, jembatan: 'GM-A2', noPile: 'A2-01', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 10, jembatan: 'GM-A2', noPile: 'A2-02', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 11, jembatan: 'GM-A2', noPile: 'A2-03', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 12, jembatan: 'GM-A2', noPile: 'A2-04', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 13, jembatan: 'GM-A2', noPile: 'A2-05', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 14, jembatan: 'GM-A2', noPile: 'A2-06', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 15, jembatan: 'GM-A2', noPile: 'A2-07', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' },
    { noBaris: 16, jembatan: 'GM-A2', noPile: 'A2-08', tanggalUji: '', konsistensiTanah: '', panjangPile: '', diameter: '1.50', pantulanGelombang: '', bta: '', klasifikasi: '', keterangan: '' }
  ];

  const CPM_ACTIVITIES_BY_FORM = {
    'QC-MK-01': [
      { noAktivitas: 8, label: '08. Bongkar railing/guardrail lama', mulaiKal: 4, selesaiKal: 4 },
      { noAktivitas: 9, label: '09. Pembongkaran Beton - lantai jembatan lama', mulaiKal: 5, selesaiKal: 6 },
      { noAktivitas: 10, label: '10. Pembongkaran Beton - abutment lama', mulaiKal: 9, selesaiKal: 11 },
      { noAktivitas: 11, label: '11. Bongkar jembatan rangka baja lama', mulaiKal: 6, selesaiKal: 9 }
    ],
    'QC-MK-02': [
      { noAktivitas: 12, label: '12. Galian perkerasan beraspal', mulaiKal: 4, selesaiKal: 5 },
      { noAktivitas: 13, label: '13. Galian Perkerasan Berbutir', mulaiKal: 5, selesaiKal: 6 },
      { noAktivitas: 50, label: '50. Galian biasa - pakai ulang (SY-1)', mulaiKal: 4, selesaiKal: 6 },
      { noAktivitas: 51, label: '51. Galian biasa - buang ke DA-1 (L = 1,8 km)', mulaiKal: 7, selesaiKal: 8 },
      { noAktivitas: 56, label: '56. Hampar & padatkan buangan DA-1/DA-2', mulaiKal: 5, selesaiKal: 16 }
    ],
    'QC-MK-03': [
      { noAktivitas: 45, label: '45. Laston AC-WC', mulaiKal: 44, selesaiKal: 44 },
      { noAktivitas: 46, label: '46. Lapis perekat', mulaiKal: 44, selesaiKal: 44 },
      { noAktivitas: 49, label: '49. Siar muai modular 160 mm', mulaiKal: 40, selesaiKal: 41 },
      { noAktivitas: 57, label: '57. Lapis Fondasi Agregat Kelas A - segmen jalan', mulaiKal: 11, selesaiKal: 13 },
      { noAktivitas: 58, label: '58. Lapis Fondasi Agregat Kelas A - oprit dekat abutment', mulaiKal: 36, selesaiKal: 36 },
      { noAktivitas: 59, label: '59. Lapis Fondasi Bawah Beton Kurus - segmen jalan', mulaiKal: 12, selesaiKal: 16 },
      { noAktivitas: 60, label: '60. Lapis Fondasi Bawah Beton Kurus - oprit dekat abutment', mulaiKal: 37, selesaiKal: 38 },
      { noAktivitas: 61, label: '61. Perkerasan beton semen fs 4,5 MPa - segmen jalan', mulaiKal: 13, selesaiKal: 24 },
      { noAktivitas: 62, label: '62. Perkerasan beton semen fs 4,5 MPa - oprit dekat abutment', mulaiKal: 38, selesaiKal: 40 },
      { noAktivitas: 63, label: '63. Kereb tegak A1h', mulaiKal: 15, selesaiKal: 18 },
      { noAktivitas: 64, label: '64. Deck Drain Tipe 1', mulaiKal: 33, selesaiKal: 33 },
      { noAktivitas: 65, label: '65. Pipa Drainase PVC Diameter 150 mm', mulaiKal: 38, selesaiKal: 38 },
      { noAktivitas: 66, label: '66. Saluran U Pracetak Tipe DS 2', mulaiKal: 9, selesaiKal: 15 },
      { noAktivitas: 68, label: '68. Marka termoplastik', mulaiKal: 45, selesaiKal: 45 }
    ],
    'QC-STR-01': [
      { noAktivitas: 31, label: '31. Baja tulangan BjTS 420 - abutment A1', mulaiKal: 17, selesaiKal: 24 },
      { noAktivitas: 32, label: '32. Baja tulangan BjTS 420 - abutment A2', mulaiKal: 19, selesaiKal: 26 },
      { noAktivitas: 33, label: "33. Beton fc'30 abutment & pile cap - abutment A1", mulaiKal: 18, selesaiKal: 25 },
      { noAktivitas: 34, label: "34. Beton fc'30 abutment & pile cap - abutment A2", mulaiKal: 20, selesaiKal: 27 },
      { noAktivitas: 42, label: "42. Beton fc'40 pelat lantai", mulaiKal: 36, selesaiKal: 39 },
      { noAktivitas: 43, label: '43. Baja tulangan BjTS 420', mulaiKal: 33, selesaiKal: 36 },
      { noAktivitas: 44, label: "44. Beton fc'30 trotoar", mulaiKal: 39, selesaiKal: 40 }
    ],
    'QC-STR-02': [
      { noAktivitas: 29, label: "29. Beton fc'10 lantai kerja - pile cap A1", mulaiKal: 16, selesaiKal: 16 },
      { noAktivitas: 30, label: "30. Beton fc'10 lantai kerja - pile cap A2", mulaiKal: 18, selesaiKal: 18 },
      { noAktivitas: 33, label: "33. Beton fc'30 abutment & pile cap - abutment A1", mulaiKal: 18, selesaiKal: 25 },
      { noAktivitas: 34, label: "34. Beton fc'30 abutment & pile cap - abutment A2", mulaiKal: 20, selesaiKal: 27 },
      { noAktivitas: 42, label: "42. Beton fc'40 pelat lantai", mulaiKal: 36, selesaiKal: 39 },
      { noAktivitas: 44, label: "44. Beton fc'30 trotoar", mulaiKal: 39, selesaiKal: 40 }
    ],
    'QC-STR-03': [
      { noAktivitas: 36, label: '36. Baja struktur jembatan - penyediaan', mulaiKal: 3, selesaiKal: 23 },
      { noAktivitas: 37, label: '37. Baja struktur jembatan - tumpuan/perancah sementara di sungai', mulaiKal: 22, selesaiKal: 24 },
      { noAktivitas: 38, label: '38. Baja struktur jembatan - erection sisi A1', mulaiKal: 26, selesaiKal: 29 },
      { noAktivitas: 39, label: '39. Baja struktur jembatan - erection sisi A2', mulaiKal: 28, selesaiKal: 31 },
      { noAktivitas: 40, label: '40. Baja struktur jembatan - penutupan busur di tengah', mulaiKal: 32, selesaiKal: 33 },
      { noAktivitas: 41, label: '41. Baja struktur jembatan - pengencangan akhir & penurunan perancah', mulaiKal: 34, selesaiKal: 35 },
      { noAktivitas: 47, label: '47. Landasan pot bearing - A1', mulaiKal: 25, selesaiKal: 25 },
      { noAktivitas: 48, label: '48. Landasan pot bearing - A2', mulaiKal: 27, selesaiKal: 27 }
    ],
    'QC-STR-04': [
      { noAktivitas: 38, label: '38. Baja struktur jembatan - erection sisi A1', mulaiKal: 26, selesaiKal: 29 },
      { noAktivitas: 39, label: '39. Baja struktur jembatan - erection sisi A2', mulaiKal: 28, selesaiKal: 31 },
      { noAktivitas: 40, label: '40. Baja struktur jembatan - penutupan busur di tengah', mulaiKal: 32, selesaiKal: 33 },
      { noAktivitas: 41, label: '41. Baja struktur jembatan - pengencangan akhir & penurunan perancah', mulaiKal: 34, selesaiKal: 35 }
    ],
    'QC-GEO-01': [
      { noAktivitas: 20, label: '20. Tiang bor Ø1500 - abutment A1', mulaiKal: 12, selesaiKal: 13 },
      { noAktivitas: 21, label: '21. Tiang bor Ø1500 - abutment A2', mulaiKal: 14, selesaiKal: 15 },
      { noAktivitas: 22, label: '22. Uji PDLT tiang Ø1500 - 1 tiang A1', mulaiKal: 17, selesaiKal: 17 },
      { noAktivitas: 23, label: '23. Uji PDLT tiang Ø1500 - 1 tiang A2', mulaiKal: 19, selesaiKal: 19 },
      { noAktivitas: 26, label: '26. Uji CSL tiang Ø1500 - 2 tiang A1', mulaiKal: 15, selesaiKal: 15 },
      { noAktivitas: 27, label: '27. Uji CSL tiang Ø1500 - 2 tiang A2', mulaiKal: 17, selesaiKal: 17 }
    ],
    'QC-GEO-02': [
      { noAktivitas: 24, label: '24. Uji keutuhan tiang (PIT) - 8 tiang A1', mulaiKal: 15, selesaiKal: 15 },
      { noAktivitas: 25, label: '25. Uji keutuhan tiang (PIT) - 8 tiang A2', mulaiKal: 17, selesaiKal: 17 }
    ],
    'QC-GEO-03': [
      { noAktivitas: 14, label: '14. Galian struktur 0 - 2 M', mulaiKal: 11, selesaiKal: 11 },
      { noAktivitas: 15, label: '15. Galian struktur 2 - 4 M - pile cap A1', mulaiKal: 14, selesaiKal: 14 },
      { noAktivitas: 16, label: '16. Galian struktur 2 - 4 M - pile cap A2', mulaiKal: 16, selesaiKal: 16 },
      { noAktivitas: 17, label: '17. Tambahan galian struktur berair - pile cap A1', mulaiKal: 14, selesaiKal: 14 },
      { noAktivitas: 18, label: '18. Tambahan galian struktur berair - pile cap A2', mulaiKal: 16, selesaiKal: 16 },
      { noAktivitas: 19, label: '19. Timbunan Biasa dari Hasil Galian', mulaiKal: 24, selesaiKal: 25 },
      { noAktivitas: 28, label: '28. Timbunan kembali granular', mulaiKal: 27, selesaiKal: 28 },
      { noAktivitas: 35, label: '35. Geotekstil filter kelas 2', mulaiKal: 27, selesaiKal: 27 },
      { noAktivitas: 52, label: '52. Timbunan Biasa dari Hasil Galian', mulaiKal: 5, selesaiKal: 8 },
      { noAktivitas: 53, label: '53. Timbunan Pilihan Halus dari Sumber Galian', mulaiKal: 8, selesaiKal: 14 },
      { noAktivitas: 54, label: '54. Stabilisasi Tanah Dasar dengan Semen', mulaiKal: 7, selesaiKal: 9 },
      { noAktivitas: 55, label: '55. Penyiapan Badan Jalan pada Galian', mulaiKal: 9, selesaiKal: 12 }
    ]
  };

  function item(code, text, criteria, method, isHoldPoint) {
    return {
      code: code,
      text: text,
      criteria: criteria,
      method: method,
      isHoldPoint: Boolean(isHoldPoint)
    };
  }

  const FORMS = [
    {
      noForm: 'QC-MK-01',
      formNumber: 1,
      judul: 'Pembongkaran jembatan lama',
      judulKop: 'DAFTAR SIMAK INSPEKSI - PEMBONGKARAN JEMBATAN LAMA',
      bidang: 'MK',
      acuan: 'BAB II Bagian IV',
      frekuensi: 'Tiap tahap bongkar',
      hasWeather: true,
      hasWind: true,
      metadataFields: [
        { key: 'bagianDibongkar', label: 'Bagian dibongkar', type: 'checkboxes', options: ['Railing', 'Lantai', 'Rangka', 'Abutment'] },
        { key: 'noIzinKerja', label: 'No. izin kerja / JSA', type: 'text', placeholder: 'No. izin kerja / JSA' },
        { key: 'craneKapasitas', label: 'Crane / kapasitas (t)', type: 'text', placeholder: 'Tipe crane / kapasitas t' },
        { key: 'cuaca', label: 'Cuaca', type: 'select', options: ['', 'Cerah', 'Mendung', 'Hujan'] },
        { key: 'anginMs', label: 'Kecepatan angin (m/detik)', type: 'text', placeholder: 'contoh: 4.5' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI DAN PERIZINAN',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin memulai pekerjaan', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Survei kondisi jembatan lama bersama Konsultan Pengawas', 'Berita acara survei', 'Dokumen'),
            item('1c', 'Metode kerja, analisis tahapan, lifting plan tiap segmen', 'Disetujui', 'Dokumen'),
            item('1d', 'RMLLP dan penutupan jembatan', 'Disetujui; rambu dan pengalihan terpasang', 'Dokumen'),
            item('1e', 'SILO crane, SIO operator, sertifikat rigger', 'Masih berlaku', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'PERSIAPAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Utilitas yang menempel di jembatan lama', 'Diputus dan dipindahkan bersama pemiliknya', 'Visual'),
            item('2b', 'Jaring atau lantai kerja sementara di bawah lantai', 'Terpasang sebelum bongkar', 'Visual'),
            item('2c', 'Zona jatuh dan area bawah jembatan', 'Ditutup dan diberi pembatas', 'Visual'),
            item('2d', 'Platform crane', 'Rata, padat, sesuai lifting plan', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PERALATAN DAN K3',
          isHoldPoint: false,
          items: [
            item('3a', 'Crane, sling, dan shackle', 'Kapasitas >= berat segmen terberat; tanda uji', 'Dokumen'),
            item('3b', 'Alat potong dan APAR', 'Laik pakai; APAR di dekat titik potong', 'Visual'),
            item('3c', 'APD dan full body harness untuk kerja di ketinggian', 'Lengkap dan dipakai', 'Visual'),
            item('3d', 'Kecepatan angin', 'Di bawah batas angkat Subbab 4.2 BAB I', 'Ukur')
          ]
        },
        {
          groupNo: 4,
          title: 'PELAKSANAAN',
          isHoldPoint: false,
          items: [
            item('4a', 'Urutan bongkar: railing -> lantai -> rangka -> perletakan dan abutment', 'Sesuai metode', 'Visual'),
            item('4b', 'Lantai beton dibongkar dari tengah ke tumpuan secara simetris', 'Puing dimuat di darat', 'Visual'),
            item('4c', 'Segmen rangka dipegang crane sebelum dipotong', 'Sesuai lifting plan', 'Visual'),
            item('4d', 'Penopang sementara bila rangka tidak stabil', 'Terpasang', 'Visual'),
            item('4e', 'Abutment lama dibongkar sampai elevasi gambar', 'Elevasi tercapai', 'Survei'),
            item('4f', 'Puing ke DA-2; baja ke G-1', 'Tercatat di tiket angkut', 'Dokumen')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Dasar dan tebing sungai', 'Bersih dari puing pada akhir hari kerja', 'Visual'),
            item('5b', 'Inventarisasi dan serah terima baja lama', 'Berita acara ke pemilik aset', 'Dokumen')
          ]
        }
      ],
      subtables: []
    },
    {
      noForm: 'QC-MK-02',
      formNumber: 2,
      judul: 'Galian jalan, angkutan, dan disposal (dengan log ritase)',
      judulKop: 'DAFTAR SIMAK INSPEKSI - GALIAN JALAN, ANGKUTAN, DAN DISPOSAL',
      bidang: 'MK',
      acuan: 'BAB II Bagian VI; BAB V Bagian I',
      frekuensi: 'Harian selama galian',
      hasWeather: true,
      hasWind: false,
      metadataFields: [
        { key: 'tujuanMaterial', label: 'Tujuan material', type: 'checkboxes', options: ['SY-1', 'DA-1', 'DA-2'] },
        { key: 'jumlahDumpTruck', label: 'Jumlah dump truck (unit tronton 10 t)', type: 'text', placeholder: 'contoh: 6 unit' },
        { key: 'elevasiAwalDA1', label: 'Elevasi awal DA-1 (m & tanggal)', type: 'text', placeholder: 'contoh: +12.40 m (tgl ...)' },
        { key: 'cuaca', label: 'Cuaca', type: 'select', options: ['', 'Cerah', 'Mendung', 'Hujan'] }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI DAN PERIZINAN',
          isHoldPoint: false,
          items: [
            item('1a', 'Perjanjian dengan pemilik kaveling DA-1 dan DA-2', 'Sah dan ditandatangani', 'Dokumen'),
            item('1b', 'MC-0 dan penampang galian', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1c', 'Rute angkutan dalam RMLLP', 'Muatan <= JBI; rute disetujui', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'PERSIAPAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Patok batas dan elevasi rencana galian', 'Terpasang', 'Survei'),
            item('2b', 'Elevasi awal DA-1 sebelum pengurugan', 'Terukur dan tercatat', 'Survei'),
            item('2c', 'Blok kaveling DA-1', 'Bersih dari tanaman dan sampah; saluran lingkungan berfungsi', 'Visual'),
            item('2d', 'Washing bay di pintu keluar', 'Berfungsi', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PERALATAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Excavator', 'Laik pakai', 'Visual'),
            item('3b', 'Dump truck tronton 10 t, bak ditutup terpal', 'Jumlah sesuai rencana angkutan', 'Visual'),
            item('3c', 'Vibratory roller di DA-1', 'Laik pakai', 'Visual')
          ]
        },
        {
          groupNo: 4,
          title: 'PELAKSANAAN',
          isHoldPoint: false,
          items: [
            item('4a', 'Elevasi dan lebar galian', 'Elevasi +/-3 cm; lebar >= gambar', 'Survei'),
            item('4b', 'Tanah layak dipilah ke SY-1', 'Bukan organik atau gambut', 'Visual'),
            item('4c', 'Tiket angkut tiap rit', 'Diparaf di pintu keluar dan di tujuan', 'Dokumen'),
            item('4d', 'Penghamparan di DA-1', 'Lapis <= 30 cm; dipadatkan vibratory roller', 'Ukur'),
            item('4e', 'Puing di DA-2', 'Dipecah <= 15 cm; dihampar dan dipadatkan', 'Ukur'),
            item('4f', 'Jalan nasional', 'Bebas ceceran tanah', 'Visual')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Rekap volume buangan per tujuan', 'Sesuai rekap tiket angkut (SY-1, DA-1, DA-2)', 'Rekap'),
            item('5b', 'Elevasi akhir dan kemiringan DA-1', 'Sesuai kesepakatan; kemiringan >= 1% ke saluran', 'Survei'),
            item('5c', 'Berita acara penyerahan tanah urug', 'Ditandatangani pemilik kaveling', 'Dokumen')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_Ritase',
          title: 'LOG RITASE HARIAN',
          footnote: 'Tujuan: SY-1 (stockpile), DA-1 (urugan kaveling), DA-2 (jalan lingkungan kaveling). Rekap harian dijumlahkan per tujuan (BAB II Bagian VI).',
          fixedRows: false,
          columns: [
            { key: 'jam', label: 'Jam', type: 'text', placeholder: '08:15' },
            { key: 'noPolisi', label: 'No. polisi', type: 'text', placeholder: 'P 1234 XX' },
            { key: 'asalSta', label: 'Asal (STA)', type: 'text', placeholder: '0+150' },
            { key: 'tujuan', label: 'Tujuan', type: 'select', options: ['', 'SY-1', 'DA-1', 'DA-2'] },
            { key: 'jenisMaterial', label: 'Jenis material', type: 'text', placeholder: 'Tanah / Puing' },
            { key: 'volume', label: 'Volume (m3 lepas)', type: 'text', placeholder: '7.0' },
            { key: 'parafKeluar', label: 'Paraf keluar', type: 'text', placeholder: 'Inisial' },
            { key: 'parafTujuan', label: 'Paraf tujuan', type: 'text', placeholder: 'Inisial' }
          ]
        }
      ]
    },
    {
      noForm: 'QC-MK-03',
      formNumber: 3,
      judul: 'Perkerasan jalan pendekat dan lapis aus lantai jembatan',
      judulKop: 'DAFTAR SIMAK INSPEKSI - PERKERASAN JALAN PENDEKAT DAN LAPIS AUS LANTAI JEMBATAN',
      bidang: 'MK',
      acuan: 'BAB V Bagian IV-VII; BAB IV Bagian IX; BAB VI Bagian I, III',
      frekuensi: 'Tiap lapis dan segmen',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'lapis', label: 'Lapis', type: 'checkboxes', options: ['Agregat A', 'LMC', 'JPCP', 'AC-WC lantai jembatan'] },
        { key: 'noJmf', label: 'No. JMF / mix design', type: 'text', placeholder: 'No. JMF disetujui' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin memulai pekerjaan', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Rancangan campuran / JMF', 'Disetujui', 'Dokumen'),
            item('1c', 'Lapis di bawahnya', 'Sudah diterima (tanah dasar: BAB V Bagian III)', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'LAPIS FONDASI AGREGAT KELAS A DAN LMC',
          isHoldPoint: false,
          items: [
            item('2a', 'Kepadatan agregat kelas A', '>= 100% kepadatan kering maksimum', 'Konus pasir'),
            item('2b', 'Elevasi lapis fondasi', '+0 / -1 cm', 'Survei'),
            item('2c', 'Tebal LMC dan benda uji', 'Tebal >= 150 mm; benda uji diambil', 'Ukur'),
            item('2d', 'Lapisan pemisah (bond breaker) di atas LMC', 'Terpasang sesuai gambar', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PERKERASAN KAKU JPCP',
          isHoldPoint: false,
          items: [
            item('3a', 'Ruji Ø38 mm, panjang 45 cm, jarak 30 cm', 'Sejajar sumbu jalan; setengah panjang dilumasi', 'Ukur'),
            item('3b', 'Batang pengikat D16, panjang 70 cm, jarak 75 cm', 'Sesuai gambar', 'Ukur'),
            item('3c', 'Benda uji kuat lentur', 'Diambil tiap hari cor (Fs >= 4,5 MPa)', 'Dokumen'),
            item('3d', 'Gergaji sambungan susut', 'Tiap 5 m; +/-1/3 tebal; umur 4-24 jam', 'Ukur'),
            item('3e', 'Perawatan', 'Curing compound lalu basah >= 7 hari', 'Visual'),
            item('3f', 'Kerataan', 'Celah mistar 3 m <= 3 mm', 'Mistar')
          ]
        },
        {
          groupNo: 4,
          title: 'LAPIS AUS AC-WC LANTAI JEMBATAN',
          isHoldPoint: false,
          items: [
            item('4a', 'Permukaan dan lapis perekat', 'Bersih, kering; takaran diperiksa dengan pelat uji', 'Ukur'),
            item('4b', 'Lantai jembatan', 'Umur >= 28 hari; siar muai dan trotoar selesai', 'Dokumen'),
            item('4c', 'Kepadatan', '>= 98% Job Standard Density', 'Core'),
            item('4d', 'Tebal dan kerataan', 'Toleransi Seksi 6.3; mistar 3 m <= 5 mm; selisih dengan siar muai <= 3 mm', 'Ukur')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Kereb', 'Penyimpangan <= 5 mm per 3 m', 'Mistar'),
            item('5b', 'Drainase', 'Air mengalir ke outlet tanpa genangan', 'Uji alir'),
            item('5c', 'Marka termoplastik', 'Tebal >= 3 mm; garis lurus', 'Ukur')
          ]
        }
      ],
      subtables: []
    },
    {
      noForm: 'QC-STR-01',
      formNumber: 4,
      judul: 'Pembesian dan bekisting',
      judulKop: 'DAFTAR SIMAK INSPEKSI - PEMBESIAN DAN BEKISTING',
      bidang: 'Struktur',
      acuan: 'BAB III Bagian V; BAB IV Bagian VI-VII',
      frekuensi: 'Sebelum izin cor',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'lokasiAbutment', label: 'Lokasi struktur', type: 'checkboxes', options: ['A1', 'A2', 'Segmen lantai'] },
        { key: 'elemen', label: 'Elemen', type: 'checkboxes', options: ['Pile cap', 'Abutment', 'Dinding sayap', 'Lantai', 'Trotoar'] },
        { key: 'noGambarBbs', label: 'No. gambar / BBS', type: 'text', placeholder: 'No. shop drawing / BBS' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin memulai pekerjaan', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Shop drawing dan bar bending schedule', 'Disetujui', 'Dokumen'),
            item('1c', 'Mill certificate dan uji tarik BjTS 420B', 'Lulus; tiap diameter per lot', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'FABRIKASI TULANGAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Pemotongan dan pembengkokan', 'Dingin; diameter bengkok sesuai gambar', 'Visual'),
            item('2b', 'Bentuk kait dan sengkang', 'Sesuai gambar', 'Visual'),
            item('2c', 'Kondisi tulangan', 'Bebas karat lepas, minyak, dan lumpur', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PEMASANGAN TULANGAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Diameter, jumlah, dan jarak', 'Sesuai gambar', 'Ukur'),
            item('3b', 'Panjang lewatan dan penjangkaran', 'Sesuai gambar; lewatan berselang', 'Ukur'),
            item('3c', 'Selimut beton', '75 mm (struktur bawah); +/-10 mm (d <= 200) / +/-13 mm (d > 200)', 'Ukur'),
            item('3d', 'Ikatan dan spacer', 'Kokoh, tidak bergeser saat diinjak', 'Visual'),
            item('3e', 'Angkur perletakan dan railing, pipa, sleeve', 'Angkur perletakan +/-3 mm dari pusat', 'Ukur')
          ]
        },
        {
          groupNo: 4,
          title: 'BEKISTING',
          isHoldPoint: false,
          items: [
            item('4a', 'Dimensi', 'Pile cap +20 / -10 mm; abutment dan dinding sayap +/-10 mm', 'Ukur'),
            item('4b', 'Posisi as dan elevasi', 'As +/-20 mm; elevasi +/-10 mm', 'Survei'),
            item('4c', 'Vertikalitas dinding', '<= 1:500 atau maksimum 10 mm', 'Unting-unting'),
            item('4d', 'Sambungan dan permukaan', 'Rapat, bersih, diberi minyak bekisting', 'Visual'),
            item('4e', 'Penopang dan perancah', 'Kokoh sesuai gambar kerja', 'Visual')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Kebersihan di dalam bekisting', 'Bebas potongan kawat, tanah, dan air', 'Visual'),
            item('5b', 'Permintaan izin cor', 'Diajukan ke Konsultan Pengawas (hold point)', 'Dokumen', true)
          ]
        }
      ],
      subtables: []
    },
    {
      noForm: 'QC-STR-02',
      formNumber: 5,
      judul: 'Pengecoran beton (dengan hasil slump)',
      judulKop: 'DAFTAR SIMAK INSPEKSI - PENGECORAN BETON',
      bidang: 'Struktur',
      acuan: 'BAB III Bagian V; BAB IV Bagian VI-VII',
      frekuensi: 'Tiap pengecoran',
      hasWeather: true,
      hasWind: false,
      metadataFields: [
        { key: 'pemasokBeton', label: 'Pemasok beton', type: 'text', defaultValue: 'BP-1', placeholder: 'BP-1' },
        { key: 'kelasBeton', label: "Kelas beton (f'c MPa)", type: 'select', options: ['', "f'c 10 (Lantai kerja)", "f'c 30 MPa", "f'c 40 MPa (Lantai)"] },
        { key: 'elemen', label: 'Elemen / lokasi', type: 'checkboxes', options: ['Pile cap', 'Abutment', 'Dinding', 'Lantai', 'Trotoar'] },
        { key: 'slumpMin', label: 'Desain slump min (mm)', type: 'text', placeholder: '80' },
        { key: 'slumpMax', label: 'Desain slump maks (mm)', type: 'text', placeholder: '120' },
        { key: 'volumeRencana', label: 'Volume rencana (m3)', type: 'text', placeholder: 'contoh: 65' },
        { key: 'jamMulaiSelesai', label: 'Jam mulai / selesai cor', type: 'text', placeholder: '08:00 / 13:30' },
        { key: 'jumlahBendaUji', label: 'Jumlah benda uji (set)', type: 'text', placeholder: 'contoh: 2 set' },
        { key: 'cuaca', label: 'Cuaca', type: 'select', options: ['', 'Cerah', 'Mendung', 'Hujan'] }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'PERIZINAN',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin cor (Form C.4 diterima)', 'Ditandatangani Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Trial mix dan metode cor', 'Disetujui; urutan dan sambungan cor jelas', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'PERSIAPAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Bekisting basah, bersih, rapat', 'Tidak bocor', 'Visual'),
            item('2b', 'Bonding agent pada sambungan cor', 'Tersedia dan dipakai', 'Visual'),
            item('2c', 'Pelindung cuaca (terpal)', 'Tersedia', 'Visual'),
            item('2d', 'Termokopel beton massa (pile cap)', 'Terpasang di inti dan permukaan', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PERALATAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Truk mixer dan concrete pump', 'Jumlah cukup; pompa cadangan siap', 'Visual'),
            item('3b', 'Vibrator', 'Cukup, ditambah 1 cadangan', 'Visual'),
            item('3c', 'Kerucut Abrams, termometer, cetakan silinder', 'Lengkap', 'Visual'),
            item('3d', 'Lampu dan genset untuk cor malam', 'Siap', 'Visual')
          ]
        },
        {
          groupNo: 4,
          title: 'PELAKSANAAN',
          isHoldPoint: false,
          items: [
            item('4a', 'Slump tiap truk', "Lantai kerja 60-100; f'c 30: 80-120; lantai f'c 40: 100-140 mm", 'Ukur'),
            item('4b', 'Suhu beton segar', 'Sesuai trial mix', 'Ukur'),
            item('4c', 'Tinggi jatuh dan penuangan', 'Tidak terjadi segregasi', 'Visual'),
            item('4d', 'Pemadatan', 'Vibrator tiap lapis; tidak menyentuh bekisting', 'Visual'),
            item('4e', 'Benda uji silinder 150 x 300 mm', '1 set per hari cor, per 110 m3, atau per 460 m2', 'Dokumen')
          ]
        },
        {
          groupNo: 5,
          title: 'PERAWATAN DAN PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Perawatan beton', 'Basah atau curing compound >= 7 hari', 'Visual'),
            item('5b', 'Suhu beton massa', 'Beda suhu sesuai rencana; dipantau >= 7 hari', 'Termokopel'),
            item('5c', 'Permukaan setelah bongkar', 'Tanpa sarang kerikil; kerataan <= 5 mm per 3 m', 'Visual'),
            item('5d', 'Elevasi dudukan perletakan', '+/-5 mm', 'Survei')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_Slump',
          title: 'HASIL UJI SLUMP DAN SUHU PER TRUK MIXER',
          footnote: "Rentang slump rencana: Lantai kerja 60-100 mm; f'c 30: 80-120 mm; lantai f'c 40: 100-140 mm.",
          fixedRows: false,
          columns: [
            { key: 'noTruk', label: 'No. truk', type: 'text', placeholder: 'TM-01' },
            { key: 'jamTiba', label: 'Jam tiba', type: 'text', placeholder: '08:10' },
            { key: 'jamTuang', label: 'Jam tuang', type: 'text', placeholder: '08:25' },
            { key: 'volume', label: 'Volume (m3)', type: 'text', placeholder: '7.0' },
            { key: 'slump', label: 'Slump (mm)', type: 'text', placeholder: '105' },
            { key: 'suhu', label: 'Suhu (C)', type: 'text', placeholder: '30.5' },
            { key: 'bendaUji', label: 'Benda uji', type: 'text', placeholder: 'Set 1' },
            { key: 'paraf', label: 'Paraf', type: 'text', placeholder: 'Inisial' }
          ]
        }
      ]
    },
    {
      noForm: 'QC-STR-03',
      formNumber: 6,
      judul: 'Fabrikasi, pengecatan, dan erection rangka baja',
      judulKop: 'DAFTAR SIMAK INSPEKSI - FABRIKASI, PENGECATAN, DAN ERECTION RANGKA BAJA',
      bidang: 'Struktur',
      acuan: 'BAB IV Bagian I-V',
      frekuensi: 'Tiap segmen dan tahap erection',
      hasWeather: false,
      hasWind: true,
      metadataFields: [
        { key: 'segmenBuhul', label: 'Segmen / buhul', type: 'text', placeholder: 'contoh: Segmen S1-S2 / Buhul B3' },
        { key: 'tahap', label: 'Tahap', type: 'checkboxes', options: ['Bengkel', 'Perletakan', 'Erection', 'Penurunan tumpuan'] },
        { key: 'craneTon', label: 'Kapasitas crane (t)', type: 'text', placeholder: 'contoh: 80 t' },
        { key: 'anginMs', label: 'Kecepatan angin (m/detik)', type: 'text', placeholder: 'contoh: 5.2' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI',
          isHoldPoint: false,
          items: [
            item('1a', 'Shop drawing termasuk camber', 'Disetujui', 'Dokumen'),
            item('1b', 'Sertifikat baja per heat number', 'SM490B (BJ 44); V2-V13 SM490YB', 'Dokumen'),
            item('1c', 'WPS/PQR dan sertifikat juru las', 'Disetujui dan berlaku', 'Dokumen'),
            item('1d', 'Metode erection, perancah, lifting plan', 'Disetujui', 'Dokumen'),
            item('1e', 'SILO crane, SIO operator dan rigger', 'Masih berlaku', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'FABRIKASI DAN PENGECATAN (BENGKEL)',
          isHoldPoint: false,
          items: [
            item('2a', 'Dimensi dan trial assembly', 'Sesuai shop drawing dan camber', 'Ukur'),
            item('2b', 'Las', 'Visual 100%; UT/RT/MT/PT dalam batas AWS D1.5', 'NDT'),
            item('2c', 'Persiapan permukaan', 'Sa 2 1/2 (ISO 8501-1)', 'Visual'),
            item('2d', 'Tebal cat tiap lapis dan total', '3 x 80 um; total >= 240 um; tidak ada titik < 80%', 'DFT gauge'),
            item('2e', 'Bidang kontak friksi', 'Primer IZS 80 um, tidak dicat lapis lain', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PERLETAKAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Tipe dan kapasitas', 'Sesuai gambar dan sertifikat', 'Dokumen'),
            item('3b', 'Posisi, arah gerak, elevasi', 'Elevasi dudukan +/-5 mm; posisi +/-10 mm', 'Survei'),
            item('3c', 'Grout dudukan', 'Penuh tanpa rongga', 'Visual')
          ]
        },
        {
          groupNo: 4,
          title: 'ERECTION',
          isHoldPoint: false,
          items: [
            item('4a', 'Tumpuan sementara', 'Sesuai metode; tidak menutup alur sungai melebihi izin', 'Visual'),
            item('4b', 'Urutan pemasangan', 'Batang bawah dan gelagar dari tumpuan ke tengah, lalu vertikal dan busur', 'Visual'),
            item('4c', 'Ikatan angin', 'Dipasang segera untuk stabilitas lateral', 'Visual'),
            item('4d', 'Kecepatan angin saat angkat', 'Di bawah batas Subbab 4.2 BAB I', 'Ukur'),
            item('4e', 'Geometri dan camber tiap tahap', 'Koordinat buhul sesuai persamaan busur + camber', 'Total station'),
            item('4f', 'Penurunan tumpuan sementara', 'Bertahap dan simetris; lendutan dicatat', 'Survei')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Bentang dan tinggi busur', '56 m antara as perletakan; tinggi busur 11,2 m', 'Survei'),
            item('5b', 'Perbaikan cat di sambungan', 'DFT sesuai sistem cat', 'DFT gauge'),
            item('5c', 'Perancah sementara', 'Dibongkar seluruhnya; sungai bersih', 'Visual')
          ]
        }
      ],
      subtables: []
    },
    {
      noForm: 'QC-STR-04',
      formNumber: 7,
      judul: 'Laporan pengencangan baut mutu tinggi',
      judulKop: 'DAFTAR SIMAK INSPEKSI - PENGENCANGAN BAUT MUTU TINGGI',
      bidang: 'Struktur',
      acuan: 'BAB IV Bagian III',
      frekuensi: 'Tiap sambungan',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'sambunganBuhul', label: 'Sambungan / buhul', type: 'text', placeholder: 'contoh: Buhul L3-U3' },
        { key: 'lotBaut', label: 'Lot baut F10T M24', type: 'text', placeholder: 'No. lot baut' },
        { key: 'metodeKencang', label: 'Metode pengencangan', type: 'checkboxes', options: ['Turn-of-nut', 'Kunci torsi'] },
        { key: 'alatKalibrasi', label: 'No. alat / tgl kalibrasi', type: 'text', placeholder: 'No. seri / tanggal kalibrasi' },
        { key: 'pratarikMin', label: 'Pratarik minimum', type: 'text', defaultValue: '247 kN', readOnlyDefault: true }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'PERSIAPAN',
          isHoldPoint: false,
          items: [
            item('1a', 'Set baut', '1 baut, 1 mur, 2 ring dari satu lot; kering', 'Visual'),
            item('1b', 'Pelumasan ulang', 'Tidak dilakukan tanpa persetujuan', 'Visual'),
            item('1c', 'Bidang kontak', 'Bersih; primer IZS utuh', 'Visual')
          ]
        },
        {
          groupNo: 2,
          title: 'PENGENCANGAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Kencang awal (snug tight)', 'Pelat rapat; dari tengah kelompok ke tepi', 'Visual'),
            item('2b', 'Geometri busur', 'Sudah diterima sebelum kencang akhir', 'Dokumen'),
            item('2c', 'Kencang akhir', 'Pratarik >= 247 kN; semua baut diberi tanda', 'Visual'),
            item('2d', 'Baut yang sudah kencang penuh', 'Tidak dipakai ulang', 'Visual')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_Baut_Pra',
          title: 'A. VERIFIKASI PRA-PEMASANGAN (alat ukur tegangan baut, >= 3 set per kombinasi per hari)',
          footnote: 'Pratarik terukur harus >= 247 kN untuk baut F10T M24, minimal 3 set per kombinasi per hari.',
          fixedRows: false,
          columns: [
            { key: 'lot', label: 'Lot', type: 'text', placeholder: 'LOT-A1' },
            { key: 'panjang', label: 'Panjang (mm)', type: 'text', placeholder: '90' },
            { key: 'rotasiTorsi', label: 'Rotasi / torsi', type: 'text', placeholder: '1/2 putaran' },
            { key: 'pratarik', label: 'Pratarik terukur (kN)', type: 'text', placeholder: '255' },
            { key: 'memenuhi', label: '>= 247 kN? (Auto)', type: 'computed' },
            { key: 'paraf', label: 'Paraf', type: 'text', placeholder: 'Inisial' }
          ]
        },
        {
          key: 'Log_Baut_Sambungan',
          title: 'B. CATATAN PENGENCANGAN PER SAMBUNGAN',
          footnote: 'Baris yang telah diparaf Konsultan Pengawas terkunci otomatis untuk menjaga keutuhan verifikasi.',
          fixedRows: false,
          hasSupervisorColumn: 'parafPengawas',
          columns: [
            { key: 'buhulBatang', label: 'Buhul / batang', type: 'text', placeholder: 'Buhul L2' },
            { key: 'jumlahBaut', label: 'Jumlah baut', type: 'text', placeholder: '24' },
            { key: 'snugTightJam', label: 'Snug tight (jam)', type: 'text', placeholder: '09:30' },
            { key: 'kencangAkhirJam', label: 'Kencang akhir (jam)', type: 'text', placeholder: '11:00' },
            { key: 'tandaLengkap', label: 'Tanda lengkap', type: 'select', options: ['', 'Ya', 'Tdk'] },
            { key: 'bautDitolak', label: 'Baut ditolak', type: 'text', placeholder: '0' },
            { key: 'parafKontraktor', label: 'Paraf Kontraktor', type: 'text', placeholder: 'Inisial' },
            { key: 'parafPengawas', label: 'Paraf Konsultan Pengawas', type: 'text', placeholder: 'Inisial', ownerRole: 'KONSULTAN_PENGAWAS' }
          ]
        }
      ]
    },
    {
      noForm: 'QC-GEO-01',
      formNumber: 8,
      judul: 'Tiang bor Ø1.500 mm (dengan catatan pengecoran)',
      judulKop: 'DAFTAR SIMAK INSPEKSI - TIANG BOR Ø1.500 MM',
      bidang: 'Geotek',
      acuan: 'BAB III Bagian III',
      frekuensi: 'Tiap tiang',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'abutment', label: 'Abutment', type: 'checkboxes', options: ['A1', 'A2'] },
        { key: 'noTiang', label: 'No. tiang', type: 'text', placeholder: 'contoh: A1-01' },
        { key: 'koordinatRencana', label: 'Koordinat rencana (X, Y)', type: 'text', placeholder: 'X ... Y ...' },
        { key: 'elevasiDasarPileCap', label: 'Elevasi dasar pile cap (m)', type: 'text', placeholder: 'contoh: +10.50' },
        { key: 'panjangRencana', label: 'Panjang rencana (m, >= 13 m)', type: 'text', defaultValue: '13', placeholder: '13' },
        { key: 'tiangUji', label: 'Tiang uji', type: 'checkboxes', options: ['PIT', 'CSL', 'PDLT'] }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin memulai pekerjaan', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Hasil bor dan sondir konfirmasi', 'Dinilai Konsultan Perencana', 'Dokumen'),
            item('1c', 'Metode pengeboran, cairan, tremie', 'Disetujui', 'Dokumen'),
            item('1d', 'SILO dan SIO rig bor dan crane', 'Masih berlaku', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'PERSIAPAN DAN PERALATAN',
          isHoldPoint: false,
          items: [
            item('2a', 'Platform kerja', 'Rata dan padat', 'Visual'),
            item('2b', 'Marking titik tiang', 'Sesuai koordinat', 'Survei'),
            item('2c', 'Casing sementara', 'Diameter dalam >= 1,50 m; tebal >= 10 mm; lurus', 'Ukur'),
            item('2d', 'Alat uji cairan', 'Mud balance, corong Marsh, sand content kit, pH', 'Visual')
          ]
        },
        {
          groupNo: 3,
          title: 'PENGEBORAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Posisi as', '<= 75 mm dari rencana', 'Survei'),
            item('3b', 'Kemiringan', '<= 1:100', 'Ukur'),
            item('3c', 'Log bor', 'Jenis tanah dicatat tiap kedalaman', 'Dokumen'),
            item('3d', 'Cairan saat bor', 'BJ 1,03-1,10; Marsh 32-50 detik; pH 9,5-12', 'Uji'),
            item('3e', 'Kedalaman akhir', 'Panjang >= 13 m dari dasar pile cap; lapisan pendukung tercapai', 'Ukur')
          ]
        },
        {
          groupNo: 4,
          title: 'SEBELUM COR (HOLD POINT)',
          isHoldPoint: true,
          items: [
            item('4a', 'Endapan dasar lubang', '<= 50 mm', 'Ukur', true),
            item('4b', 'Cairan sebelum cor', 'BJ <= 1,10; pasir <= 4%', 'Uji', true),
            item('4c', 'Sangkar tulangan', '36 D25; sengkang D19-150; selimut 75 mm', 'Ukur', true),
            item('4d', 'Pipa CSL (tiang uji)', '4 pipa, ditutup bawah, diisi air', 'Visual', true)
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECORAN TREMIE',
          isHoldPoint: false,
          items: [
            item('5a', 'Doket beton dan slump', "f'c 30 MPa; slump 175-225 mm", 'Ukur'),
            item('5b', 'Ujung tremie', 'Selalu terbenam >= 2 m; cor menerus', 'Ukur'),
            item('5c', 'Volume beton', '>= volume teoretis lubang', 'Hitung'),
            item('5d', 'Benda uji', '1 set per tiang', 'Dokumen')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_Tremie',
          title: 'CATATAN PENGECORAN TIANG',
          footnote: 'Volume teoretis Ø1,50 m = 1,767 m3 per meter panjang tiang. Ujung tremie harus selalu terbenam >= 2 m dan slump 175-225 mm.',
          fixedRows: false,
          columns: [
            { key: 'jam', label: 'Jam', type: 'text', placeholder: '10:00' },
            { key: 'volume', label: 'Volume (m3)', type: 'text', placeholder: '7.0' },
            { key: 'kumulatif', label: 'Kumulatif (m3) (Auto)', type: 'computed' },
            { key: 'elevasiBeton', label: 'Elevasi beton (m)', type: 'text', placeholder: '-9.00' },
            { key: 'panjangTremie', label: 'Panjang tremie (m)', type: 'text', placeholder: '12.0' },
            { key: 'tremieTerbenam', label: 'Tremie terbenam (m)', type: 'text', placeholder: '3.0' },
            { key: 'slump', label: 'Slump (mm)', type: 'text', placeholder: '200' }
          ]
        }
      ]
    },
    {
      noForm: 'QC-GEO-02',
      formNumber: 9,
      judul: 'Laporan uji keutuhan tiang (PIT)',
      judulKop: 'DAFTAR SIMAK INSPEKSI - LAPORAN UJI KEUTUHAN TIANG (PIT)',
      bidang: 'Geotek',
      acuan: 'BAB III Bagian IV; ASTM D5882',
      frekuensi: '16 tiang',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'alatPit', label: 'Alat PIT / kalibrasi', type: 'text', placeholder: 'Tipe alat / tgl kalibrasi' },
        { key: 'operatorPerusahaan', label: 'Operator / perusahaan', type: 'text', placeholder: 'Nama operator / lembaga uji' },
        { key: 'umurBetonHari', label: 'Umur beton saat uji (hari)', type: 'text', placeholder: 'contoh: 14 hari' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'PERSIAPAN UJI',
          isHoldPoint: false,
          items: [
            item('1a', 'Kepala tiang', 'Dibobok sampai beton sehat, rata, kering', 'Visual'),
            item('1b', 'Umur beton', 'Sesuai prosedur uji yang disetujui', 'Dokumen'),
            item('1c', 'Data tiang (panjang, diameter, log bor)', 'Tersedia untuk interpretasi', 'Dokumen')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_PIT_16',
          title: 'HASIL PENGUJIAN PIT - 16 TIANG BOR',
          footnote: 'Konsistensi tanah pada dasar tiang menurut titik bor terdekat (log bor). BTA (beta) menurut Rausche dan Goble (1979), ASTM STP 670 hlm. 500-506: 100% utuh; 80-<100% sedikit rusak; 60-<80% rusak; <60% putus. Klasifikasi: undamaged atau damaged; tiang damaged atau beranomali diselidiki dengan coring dan dievaluasi Konsultan Perencana sebelum diterima (BAB III Bagian IV).',
          fixedRows: true,
          defaultRows: PIT_DEFAULT_ROWS,
          columns: [
            { key: 'jembatan', label: 'Jembatan', type: 'readonly' },
            { key: 'noPile', label: 'No. pile', type: 'readonly' },
            { key: 'tanggalUji', label: 'Tanggal uji', type: 'date' },
            { key: 'konsistensiTanah', label: 'Konsistensi tanah*', type: 'text', placeholder: 'Padat / Keras' },
            { key: 'panjangPile', label: 'Panjang pile (m)', type: 'text', placeholder: '13.0' },
            { key: 'diameter', label: 'Diameter (m)', type: 'text', placeholder: '1.50' },
            { key: 'pantulanGelombang', label: 'Pantulan gelombang (m)', type: 'text', placeholder: '13.0' },
            { key: 'bta', label: 'BTA (%)**', type: 'text', placeholder: '100' },
            { key: 'klasifikasi', label: 'Klasifikasi', type: 'select', options: ['', 'undamaged', 'damaged'] },
            { key: 'keterangan', label: 'Keterangan', type: 'text', placeholder: 'Catatan interpretasi' }
          ]
        }
      ]
    },
    {
      noForm: 'QC-GEO-03',
      formNumber: 10,
      judul: 'Galian struktur, urugan, dan timbunan (dengan uji kepadatan)',
      judulKop: 'DAFTAR SIMAK INSPEKSI - GALIAN STRUKTUR, URUGAN, DAN TIMBUNAN',
      bidang: 'Geotek',
      acuan: 'BAB III Bagian II dan VI; BAB V Bagian I-III',
      frekuensi: 'Tiap lapis',
      hasWeather: false,
      hasWind: false,
      metadataFields: [
        { key: 'lokasiAbutment', label: 'Abutment', type: 'checkboxes', options: ['A1', 'A2'] },
        { key: 'pekerjaan', label: 'Pekerjaan', type: 'checkboxes', options: ['Galian', 'Urugan', 'Timbunan biasa', 'Pilihan', 'Granular', 'Tanah dasar'] },
        { key: 'lapisTebal', label: 'Lapis ke- / tebal (cm)', type: 'text', placeholder: 'contoh: Lapis 2 / 20 cm' }
      ],
      groups: [
        {
          groupNo: 1,
          title: 'ADMINISTRASI',
          isHoldPoint: false,
          items: [
            item('1a', 'Izin memulai pekerjaan', 'Disetujui Konsultan Pengawas', 'Dokumen'),
            item('1b', 'Uji bahan (Proctor, CBR)', 'Disetujui; per jenis tanah atau 1.000 m3', 'Dokumen'),
            item('1c', 'Uji gelar (trial) pemadatan', 'Diterima; jumlah lintasan ditetapkan', 'Dokumen')
          ]
        },
        {
          groupNo: 2,
          title: 'GALIAN STRUKTUR DAN DEWATERING',
          isHoldPoint: false,
          items: [
            item('2a', 'Elevasi dasar galian', 'Sesuai gambar', 'Survei'),
            item('2b', 'Kondisi dasar', 'Kering; bebas material lepas sebelum lantai kerja', 'Visual'),
            item('2c', 'Lereng galian', 'Sesuai metode; tidak longsor', 'Visual'),
            item('2d', 'Muka air dan air buangan', 'Di bawah dasar galian; lewat kolam endap', 'Ukur')
          ]
        },
        {
          groupNo: 3,
          title: 'PENGHAMPARAN DAN PEMADATAN',
          isHoldPoint: false,
          items: [
            item('3a', 'Tebal lapis', '<= 20 cm padat', 'Ukur'),
            item('3b', 'Kadar air', '-3% s.d. +1% kadar air optimum', 'Uji'),
            item('3c', 'Alat dan jumlah lintasan', 'Sesuai uji gelar', 'Visual'),
            item('3d', 'Timbunan granular belakang abutment', 'Dibungkus geotekstil; lewatan sesuai', 'Visual')
          ]
        },
        {
          groupNo: 4,
          title: 'PENGUJIAN',
          isHoldPoint: false,
          items: [
            item('4a', 'Kepadatan timbunan biasa', '>= 95%; >= 100% untuk 30 cm teratas', 'Konus pasir'),
            item('4b', 'Timbunan pilihan', 'CBR rendaman >= 10%; kepadatan >= 100%', 'Uji'),
            item('4c', 'Timbunan granular dan urugan kembali', 'Kepadatan >= 95%; sudut geser >= 43 derajat (granular)', 'Uji'),
            item('4d', 'Stabilisasi tanah dasar', 'Sesuai rancangan campuran; tebal >= 200 mm', 'Uji')
          ]
        },
        {
          groupNo: 5,
          title: 'PENGECEKAN AKHIR',
          isHoldPoint: false,
          items: [
            item('5a', 'Elevasi dan lebar jalan', 'Elevasi +/-3 cm; lebar >= gambar (tiap 25 m)', 'Survei')
          ]
        }
      ],
      subtables: [
        {
          key: 'Log_Konus_Pasir',
          title: 'HASIL UJI KEPADATAN LAPANGAN (KONUS PASIR, SNI 2828:2011)',
          footnote: 'Frekuensi 1 titik per 200 m2 per lapis; kepadatan = yd lapangan / yd maksimum x 100%.',
          fixedRows: false,
          columns: [
            { key: 'lokasiSta', label: 'Lokasi / STA', type: 'text', placeholder: 'STA 0+120' },
            { key: 'lapisKe', label: 'Lapis ke-', type: 'text', placeholder: '1' },
            { key: 'kadarAir', label: 'Kadar air (%)', type: 'text', placeholder: '14.2' },
            { key: 'ydLapangan', label: 'yd lapangan (t/m3)', type: 'text', placeholder: '1.92' },
            { key: 'ydMaks', label: 'yd maks (t/m3)', type: 'text', placeholder: '1.96' },
            { key: 'kepadatan', label: 'Kepadatan (%) (Auto)', type: 'computed' },
            { key: 'syarat', label: 'Syarat (%)', type: 'select', options: ['95', '100'] },
            { key: 'lulus', label: 'Lulus (Auto)', type: 'computed' }
          ]
        }
      ]
    }
  ];

  const FORM_MAP = {};
  FORMS.forEach(function (f) {
    FORM_MAP[f.noForm] = f;
  });

  function getFormById(noForm) {
    return FORM_MAP[noForm] || null;
  }

  function getTotalItemCount() {
    return FORMS.reduce(function (total, f) {
      return total + f.groups.reduce(function (gt, g) {
        return gt + g.items.length;
      }, 0);
    }, 0);
  }

  return {
    PROJECT_HEADER: PROJECT_HEADER,
    FORMS: FORMS,
    FORM_MAP: FORM_MAP,
    PIT_DEFAULT_ROWS: PIT_DEFAULT_ROWS,
    CPM_ACTIVITIES_BY_FORM: CPM_ACTIVITIES_BY_FORM,
    getFormById: getFormById,
    getTotalItemCount: getTotalItemCount
  };
});
