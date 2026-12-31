export type ProductStatus = 'AKTIF' | 'NONAKTIF';

export interface MasterDocRequirement {
  id: string;
  label: string;
  checked: boolean;
  mandatory: boolean;
}

export interface JaminanItem {
  id: string;
  unitJaminan: string;
  pemilikJaminan: string[];
  dokumenType: 'free_text' | 'master_data';
  maksDokumen: number;
  maksDokumenMandatory: number;
  masterDataSource: string;
  masterDocs: MasterDocRequirement[];
}

export interface TenorBungaRule {
  id: string;
  minPlafon: number;
  maxPlafon: number;
  tenors: number[];
  minBunga: number;
  maxBunga: number;
}

export type FeeMode = 'free' | 'fixed' | 'range';
export type FeeUnit = 'rp' | 'percent';
export type FeeRangeSubType = 'standard' | 'tiered';

export interface StandardWajibRow {
  id: string;
  tenors: number[];
  biaya: number;
  unit: FeeUnit;
}

export interface StandardTambahanRow {
  id: string;
  operator: '< Kurang dari' | '<= Kurang dari sama dengan' | '>= Lebih dari sama dengan' | '> Lebih dari';
  plafon: number;
  tambahanBiaya: number;
  unit: FeeUnit;
}

export interface TieredFeeRow {
  id: string;
  tenors: number[];
  minPlafon: number;
  maxPlafon: number;
  biaya: number;
  tambahanOpsional: number;
}

export interface FeeConfig {
  id: string;
  name: string;
  mode: FeeMode;
  unit: FeeUnit;
  fixedValue: number;
  rangeSubType: FeeRangeSubType;
  standardWajib: StandardWajibRow[];
  standardTambahan: StandardTambahanRow[];
  tieredRows: TieredFeeRow[];
}

export interface AsuransiConfig {
  enabled: boolean;
  kesehatan: { enabled: boolean; unit: FeeUnit; value: number };
  kendaraan: { enabled: boolean; unit: FeeUnit; value: number };
  jiwa: { enabled: boolean };
  kebakaran: { enabled: boolean; unit: FeeUnit; value: number };
}

export type PaketCustomerSegment = 'NEW' | 'RO' | 'ALL';

export interface PaketProdukItem {
  id: string;
  kodePaket: string;
  namaPaket: string;
  customerSegment: PaketCustomerSegment;
  plafon: number;
  danaCair: number;
  tenor: number;
  bunga: number;
  angsuran: number;
  utj: number;
  tabunganPokok: number;
  tabungan: number;
  biayaAdmin: number;
  biayaProvisi: number;
  biayaAsuransi: number;
  flgAktif: boolean;
}

export interface MasterProduct {
  id: string;
  // Tab 1: Informasi Produk Pinjaman
  menggunakanSkoring: boolean;
  namaProduk: string;
  deskripsiProduk: string;
  ketentuan: string;
  terdapatJaminan: boolean;
  jaminanList: JaminanItem[];
  // Tab 2: Informasi Struktur Kredit
  terdapatPaketProduk: boolean;
  paketList?: PaketProdukItem[];
  sistemPembayaran: string;
  minPlafon: number;
  maxPlafon: number;
  tenors: number[];
  tenorUnit: 'BULAN' | 'MINGGU';
  bungaType: 'fixed' | 'range';
  tenorBungaRules: TenorBungaRule[];
  // Tab 3: Biaya
  selectedBiaya: string[];
  biayaConfigs: Record<string, FeeConfig>;
  asuransi: AsuransiConfig;
  // Metadata
  status: ProductStatus;
  updatedAt: string;
  // Optional display overrides for table summary
  displayJaminan?: string;
  displayTenor?: string;
  displayBunga?: string;
}
