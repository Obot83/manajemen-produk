import { FeeConfig, JaminanItem, MasterProduct } from '../types/product';

export const AVAILABLE_BIAYA_OPTIONS = [
  'Biaya Administrasi',
  'Biaya Provisi',
  'Biaya Credit Checking',
  'Simpanan Pokok',
  'Simpanan Wajib',
  'Dana Duka',
  'Uang Jaminan',
] as const;

export const UNIT_JAMINAN_OPTIONS = [
  'Motor',
  'Mobil',
  'Rumah',
  'Ruko',
  'Tanah',
  'SHM',
  'SHGB',
  'Logam Mulia',
  'Deposito',
  'Usaha',
  'Peralatan Rumah Tangga',
  'Hewan Ternak',
];

export const PEMILIK_JAMINAN_OPTIONS = [
  'Milik Pribadi',
  'Orangtua',
  'Pasangan',
  'Anak',
];

export const TENOR_OPTIONS = [6, 12, 18, 24, 30, 36, 48, 60];

export const SISTEM_PEMBAYARAN_OPTIONS = [
  'Installment',
  'Flat',
  'Anuitas',
  'Efektif',
  'Balloon Payment',
];

export function createDefaultFeeConfig(name: string): FeeConfig {
  if (name === 'Biaya Administrasi') {
    return {
      id: 'adm',
      name,
      mode: 'range',
      unit: 'percent',
      fixedValue: 2.5,
      rangeSubType: 'standard',
      standardWajib: [
        { id: 'w1', tenors: [6, 12], biaya: 2.5, unit: 'percent' },
        { id: 'w2', tenors: [18, 24, 30], biaya: 2.5, unit: 'percent' },
        { id: 'w3', tenors: [6, 12], biaya: 2.5, unit: 'percent' },
      ],
      standardTambahan: [
        { id: 't1', operator: '< Kurang dari', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' },
        { id: 't2', operator: '<= Kurang dari sama dengan', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' },
        { id: 't3', operator: '>= Lebih dari sama dengan', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' },
        { id: 't4', operator: '> Lebih dari', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' },
      ],
      tieredRows: [
        { id: 'tr1', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 },
      ],
    };
  }

  if (name === 'Biaya Credit Checking') {
    return {
      id: 'cc',
      name,
      mode: 'range',
      unit: 'rp',
      fixedValue: 90000,
      rangeSubType: 'tiered',
      standardWajib: [
        { id: 'w1', tenors: [6, 12], biaya: 2.5, unit: 'percent' },
      ],
      standardTambahan: [
        { id: 't1', operator: '< Kurang dari', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' },
      ],
      tieredRows: [
        { id: 'tr1', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 },
        { id: 'tr2', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 },
        { id: 'tr3', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 },
        { id: 'tr4', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 },
      ],
    };
  }

  return {
    id: name.toLowerCase().replace(/\s+/g, '_'),
    name,
    mode: 'fixed',
    unit: name === 'Uang Jaminan' ? 'rp' : 'percent',
    fixedValue: name === 'Uang Jaminan' ? 90000 : 2.5,
    rangeSubType: 'standard',
    standardWajib: [{ id: 'w1', tenors: [6, 12], biaya: 2.5, unit: 'percent' }],
    standardTambahan: [{ id: 't1', operator: '< Kurang dari', plafon: 90000, tambahanBiaya: 2.5, unit: 'percent' }],
    tieredRows: [{ id: 'tr1', tenors: [6, 12], minPlafon: 90000, maxPlafon: 90000, biaya: 90000, tambahanOpsional: 2.5 }],
  };
}

export function createDefaultJaminan(unit = 'Motor', dokumenType: 'free_text' | 'master_data' = 'free_text'): JaminanItem {
  return {
    id: `jam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    unitJaminan: unit,
    pemilikJaminan: ['Milik Pribadi', 'Orangtua', 'Pasangan', 'Anak'],
    dokumenType,
    maksDokumen: 6,
    maksDokumenMandatory: 4,
    masterDataSource: 'master_data',
    masterDocs: [
      { id: 'md1', label: 'Foto wajah ternak', checked: true, mandatory: true },
      { id: 'md2', label: 'Foto dari kanan', checked: true, mandatory: true },
      { id: 'md3', label: 'Foto dari kiri', checked: true, mandatory: true },
      { id: 'md4', label: 'Foto dari atas', checked: true, mandatory: true },
      { id: 'md5', label: 'Foto dari bawah', checked: true, mandatory: false },
    ],
  };
}

export function createEmptyProduct(): MasterProduct {
  const defaultBiaya = [...AVAILABLE_BIAYA_OPTIONS];
  const biayaConfigs: Record<string, FeeConfig> = {};
  defaultBiaya.forEach((name) => {
    biayaConfigs[name] = createDefaultFeeConfig(name);
  });

  return {
    id: `prod-${Date.now()}`,
    menggunakanSkoring: true,
    namaProduk: '',
    deskripsiProduk: '',
    ketentuan: '',
    terdapatJaminan: true,
    jaminanList: [
      createDefaultJaminan('Motor', 'free_text'),
      createDefaultJaminan('Mobil', 'master_data'),
    ],
    terdapatPaketProduk: false,
    sistemPembayaran: 'Installment',
    minPlafon: 50000000,
    maxPlafon: 500000000,
    tenors: [6, 12, 18, 24],
    tenorUnit: 'BULAN',
    bungaType: 'range',
    tenorBungaRules: [
      {
        id: 'tb-1',
        minPlafon: 50000000,
        maxPlafon: 500000000,
        tenors: [6, 12, 18, 24],
        minBunga: 2.5,
        maxBunga: 2.5,
      },
      {
        id: 'tb-2',
        minPlafon: 50000000,
        maxPlafon: 500000000,
        tenors: [6, 12, 18, 24],
        minBunga: 2.5,
        maxBunga: 2.5,
      },
    ],
    selectedBiaya: defaultBiaya,
    biayaConfigs,
    asuransi: {
      enabled: true,
      kesehatan: { enabled: true, unit: 'rp', value: 90000 },
      kendaraan: { enabled: true, unit: 'rp', value: 90000 },
      jiwa: { enabled: true },
      kebakaran: { enabled: true, unit: 'rp', value: 90000 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
  };
}

function buildAllDefaultFees(): Record<string, FeeConfig> {
  const configs: Record<string, FeeConfig> = {};
  AVAILABLE_BIAYA_OPTIONS.forEach((name) => {
    configs[name] = createDefaultFeeConfig(name);
  });
  return configs;
}

export const INITIAL_PRODUCTS: MasterProduct[] = [
  {
    id: 'prod-1',
    menggunakanSkoring: true,
    namaProduk: 'Pinjaman UMI',
    deskripsiProduk: 'Produk pembiayaan Ultra Mikro untuk pelaku usaha kecil dan mikro dengan angsuran mingguan ringan.',
    ketentuan: 'Wajib memiliki usaha produktif minimal berjalan 6 bulan dan berdomisili di wilayah operasional cabang.',
    terdapatJaminan: false,
    jaminanList: [],
    terdapatPaketProduk: true,
    paketList: [
      {
        id: 'umi-034',
        kodePaket: '034',
        namaPaket: 'New UMI (2.6 / 30)',
        customerSegment: 'NEW',
        plafon: 2541000,
        danaCair: 2000000,
        tenor: 30,
        bunga: 50.33,
        angsuran: 98000,
        utj: 210000,
        tabunganPokok: 100000,
        tabungan: 5000,
        biayaAdmin: 210000,
        biayaProvisi: 0,
        biayaAsuransi: 21000,
        flgAktif: true,
      },
      {
        id: 'umi-035',
        kodePaket: '035',
        namaPaket: 'New UMI PRO (3.2 / 30)',
        customerSegment: 'NEW',
        plafon: 3146000,
        danaCair: 2500000,
        tenor: 30,
        bunga: 49.36,
        angsuran: 121000,
        utj: 260000,
        tabunganPokok: 100000,
        tabungan: 5000,
        biayaAdmin: 260000,
        biayaProvisi: 0,
        biayaAsuransi: 26000,
        flgAktif: true,
      },
      {
        id: 'umi-036',
        kodePaket: '036',
        namaPaket: 'RO UMI (2.6 / 30)',
        customerSegment: 'RO',
        plafon: 2541000,
        danaCair: 2000000,
        tenor: 30,
        bunga: 50.33,
        angsuran: 98000,
        utj: 210000,
        tabunganPokok: 0,
        tabungan: 5000,
        biayaAdmin: 310000,
        biayaProvisi: 0,
        biayaAsuransi: 21000,
        flgAktif: true,
      },
      {
        id: 'umi-037',
        kodePaket: '037',
        namaPaket: 'RO UMI (3.2 / 30)',
        customerSegment: 'RO',
        plafon: 3146000,
        danaCair: 2500000,
        tenor: 30,
        bunga: 49.36,
        angsuran: 121000,
        utj: 260000,
        tabunganPokok: 0,
        tabungan: 5000,
        biayaAdmin: 360000,
        biayaProvisi: 0,
        biayaAsuransi: 26000,
        flgAktif: true,
      },
    ],
    sistemPembayaran: 'Installment',
    minPlafon: 2541000,
    maxPlafon: 3146000,
    tenors: [30],
    tenorUnit: 'MINGGU',
    bungaType: 'fixed',
    tenorBungaRules: [
      { id: 'tb-umi-1', minPlafon: 1888000, maxPlafon: 3068000, tenors: [30], minBunga: 46.35, maxBunga: 46.35 },
    ],
    selectedBiaya: ['Biaya Administrasi', 'Simpanan Pokok', 'Simpanan Wajib'],
    biayaConfigs: buildAllDefaultFees(),
    asuransi: {
      enabled: true,
      kesehatan: { enabled: false, unit: 'rp', value: 0 },
      kendaraan: { enabled: false, unit: 'rp', value: 0 },
      jiwa: { enabled: true },
      kebakaran: { enabled: false, unit: 'rp', value: 0 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
    displayJaminan: '-',
    displayTenor: '30 Minggu',
    displayBunga: '46,35%',
  },
  {
    id: 'prod-2',
    menggunakanSkoring: true,
    namaProduk: 'KSP (Kredit Sertifikat Pribadi)',
    deskripsiProduk:
      'Targetting :\nKaryawan, Pengusaha kecil/Pengusaha Mikro/Pedagang\nCalon nasabah yang memiliki agunan SHM/SHGB.\n\nPositioning :\nCicilan ringan dibandingkan dengan kompetitor lain.',
    ketentuan:
      'Nasabah yang dapat menggunakan produk KSPE adalah nasabah yang diperoleh dari pelaksanaan event promosi yang dilakukan oleh Kantor Pusat ataupun Kantor Cabang terhitung mulai dari pelaksanaan event dan maksimal 14 hari sejak pelaksanaan event (Senin-Sabtu) dengan sudah ada approval dari Komite Kredit.',
    terdapatJaminan: true,
    jaminanList: [
      createDefaultJaminan('SHM', 'free_text'),
      createDefaultJaminan('SHGB', 'master_data'),
    ],
    terdapatPaketProduk: false,
    sistemPembayaran: 'Installment',
    minPlafon: 10000000,
    maxPlafon: 500000000,
    tenors: [6, 12, 24, 48],
    tenorUnit: 'BULAN',
    bungaType: 'range',
    tenorBungaRules: [
      { id: 'tb-ksp-1', minPlafon: 10000000, maxPlafon: 500000000, tenors: [6, 12, 24, 48], minBunga: 2, maxBunga: 2.5 },
    ],
    selectedBiaya: [...AVAILABLE_BIAYA_OPTIONS],
    biayaConfigs: buildAllDefaultFees(),
    asuransi: {
      enabled: true,
      kesehatan: { enabled: true, unit: 'rp', value: 90000 },
      kendaraan: { enabled: true, unit: 'rp', value: 90000 },
      jiwa: { enabled: true },
      kebakaran: { enabled: true, unit: 'rp', value: 90000 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
    displayJaminan: 'SHM, SHGB',
    displayTenor: '6, 12, 24, 48 (BULAN)',
    displayBunga: '2%',
  },
  {
    id: 'prod-3',
    menggunakanSkoring: true,
    namaProduk: 'Pinjaman - Investasi',
    deskripsiProduk: 'Fasilitas kredit jangka menengah dan panjang untuk pembelian aset produktif, renovasi tempat usaha, atau ekspansi bisnis.',
    ketentuan: 'Term of product kredit non-UMI. Wajib melampirkan laporan keuangan usaha 6 bulan terakhir.',
    terdapatJaminan: false,
    jaminanList: [],
    terdapatPaketProduk: false,
    sistemPembayaran: 'Installment',
    minPlafon: 0,
    maxPlafon: 3068000,
    tenors: [12, 18, 24, 36, 48, 60],
    tenorUnit: 'BULAN',
    bungaType: 'range',
    tenorBungaRules: [
      { id: 'tb-inv-1', minPlafon: 0, maxPlafon: 3068000, tenors: [12, 18, 24], minBunga: 1.3, maxBunga: 1.5 },
    ],
    selectedBiaya: ['Biaya Administrasi', 'Biaya Provisi'],
    biayaConfigs: buildAllDefaultFees(),
    asuransi: {
      enabled: false,
      kesehatan: { enabled: false, unit: 'rp', value: 0 },
      kendaraan: { enabled: false, unit: 'rp', value: 0 },
      jiwa: { enabled: false },
      kebakaran: { enabled: false, unit: 'rp', value: 0 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
    displayJaminan: '-',
    displayTenor: 'Bulanan',
    displayBunga: '-',
  },
  {
    id: 'prod-4',
    menggunakanSkoring: false,
    namaProduk: 'Pinjaman - Konsumtif',
    deskripsiProduk: 'Pinjaman multiguna untuk kebutuhan konsumtif karyawan dan anggota koperasi.',
    ketentuan: 'Berlaku untuk anggota aktif minimal 3 bulan dengan slip gaji resmi.',
    terdapatJaminan: false,
    jaminanList: [],
    terdapatPaketProduk: false,
    sistemPembayaran: 'Installment',
    minPlafon: 0,
    maxPlafon: 3068000,
    tenors: [12, 24, 36],
    tenorUnit: 'BULAN',
    bungaType: 'fixed',
    tenorBungaRules: [
      { id: 'tb-kon-1', minPlafon: 0, maxPlafon: 3068000, tenors: [12, 24, 36], minBunga: 1.5, maxBunga: 1.5 },
    ],
    selectedBiaya: ['Biaya Administrasi'],
    biayaConfigs: buildAllDefaultFees(),
    asuransi: {
      enabled: false,
      kesehatan: { enabled: false, unit: 'rp', value: 0 },
      kendaraan: { enabled: false, unit: 'rp', value: 0 },
      jiwa: { enabled: false },
      kebakaran: { enabled: false, unit: 'rp', value: 0 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
    displayJaminan: '-',
    displayTenor: 'Bulanan',
    displayBunga: '-',
  },
  {
    id: 'prod-5',
    menggunakanSkoring: true,
    namaProduk: 'Pinjaman Modal Kerja UMKM',
    deskripsiProduk: 'Pembiayaan modal kerja fleksibel untuk penambahan stok dan operasional usaha UMKM.',
    ketentuan: 'Usaha aktif minimal 1 tahun dengan agunan kendaraan bermotor atau sertifikat.',
    terdapatJaminan: true,
    jaminanList: [createDefaultJaminan('Motor', 'free_text'), createDefaultJaminan('Mobil', 'free_text')],
    terdapatPaketProduk: false,
    sistemPembayaran: 'Installment',
    minPlafon: 5000000,
    maxPlafon: 150000000,
    tenors: [6, 12, 18, 24, 36],
    tenorUnit: 'BULAN',
    bungaType: 'range',
    tenorBungaRules: [
      { id: 'tb-mk-1', minPlafon: 5000000, maxPlafon: 150000000, tenors: [6, 12, 18, 24, 36], minBunga: 1.8, maxBunga: 2.2 },
    ],
    selectedBiaya: ['Biaya Administrasi', 'Biaya Provisi', 'Biaya Credit Checking'],
    biayaConfigs: buildAllDefaultFees(),
    asuransi: {
      enabled: true,
      kesehatan: { enabled: false, unit: 'rp', value: 0 },
      kendaraan: { enabled: true, unit: 'rp', value: 90000 },
      jiwa: { enabled: true },
      kebakaran: { enabled: false, unit: 'rp', value: 0 },
    },
    status: 'AKTIF',
    updatedAt: '01/12/2025',
    displayJaminan: 'Motor, Mobil',
    displayTenor: '6, 12, 18, 24, 36 (BULAN)',
    displayBunga: '1,8% - 2,2%',
  },
];

export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function formatNumberID(amount: number): string {
  return amount.toLocaleString('id-ID');
}

export function getProductJaminanSummary(p: MasterProduct): string {
  if (p.displayJaminan) return p.displayJaminan;
  if (!p.terdapatJaminan || p.jaminanList.length === 0) return '-';
  const uniqueUnits = Array.from(new Set(p.jaminanList.map((j) => j.unitJaminan).filter(Boolean)));
  return uniqueUnits.length > 0 ? uniqueUnits.join(', ') : '-';
}

export function getProductTenorSummary(p: MasterProduct): string {
  if (p.displayTenor) return p.displayTenor;
  if (p.tenors.length === 0) return '-';
  if (p.tenorUnit === 'MINGGU') {
    return `${p.tenors.join(', ')} Minggu`;
  }
  return `${p.tenors.join(', ')} (BULAN)`;
}

export function getProductBungaSummary(p: MasterProduct): string {
  if (p.displayBunga) return p.displayBunga;
  if (p.tenorBungaRules.length === 0) return '-';
  const first = p.tenorBungaRules[0];
  const minStr = String(first.minBunga).replace('.', ',');
  const maxStr = String(first.maxBunga).replace('.', ',');
  if (p.bungaType === 'fixed' || first.minBunga === first.maxBunga) {
    return `${minStr}%`;
  }
  return `${minStr}% - ${maxStr}%`;
}
