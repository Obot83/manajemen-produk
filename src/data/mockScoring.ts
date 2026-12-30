import {
  ProductScoringConfig,
  RiskLevel,
  ScoringParameterItem,
  ScoringProfileConfig,
} from '../types/scoring';

export const RISK_LEVEL_OPTIONS: RiskLevel[] = [
  'Low Risk',
  'Medium Risk',
  'High Risk',
  'Very High Risk',
  'Reject',
];

function createDefaultUmumParams(): ScoringParameterItem[] {
  return [
    {
      id: 'dsr',
      name: 'DSR (Debt Service Ratio)',
      subtitle: 'Rasio Angsuran terhadap Pendapatan',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'dsr-1', label: '≤ 30%', nilai: 500 },
        { id: 'dsr-2', label: '31% – 40%', nilai: 400 },
        { id: 'dsr-3', label: '41% – 50%', nilai: 300 },
        { id: 'dsr-4', label: '51% – 60%', nilai: 200 },
        { id: 'dsr-5', label: '61% – 70%', nilai: 100 },
      ],
    },
    {
      id: 'daya-listrik',
      name: 'Daya Listrik',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'dl-1', label: '> 2200 VA', nilai: 500 },
        { id: 'dl-2', label: '2200 VA', nilai: 400 },
        { id: 'dl-3', label: '1300 VA', nilai: 300 },
        { id: 'dl-4', label: '900 VA', nilai: 200 },
        { id: 'dl-5', label: '450 VA', nilai: 100 },
      ],
    },
    {
      id: 'kepemilikan-rumah',
      name: 'Kepemilikan Rumah',
      enabled: true,
      persentase: 25,
      options: [
        { id: 'kr-1', label: 'Milik Sendiri/Pasangan', nilai: 500 },
        { id: 'kr-2', label: 'Milik Keluarga', nilai: 350 },
        { id: 'kr-3', label: 'Kontrak / Lainnya', nilai: 150 },
      ],
    },
    {
      id: 'usia',
      name: 'Usia',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'u-1', label: '> 40 tahun', nilai: 500 },
        { id: 'u-2', label: '36 – 40 tahun', nilai: 400 },
        { id: 'u-3', label: '31 – 35 tahun', nilai: 300 },
        { id: 'u-4', label: '26 – 30 tahun', nilai: 200 },
        { id: 'u-5', label: '< 25 tahun', nilai: 100 },
      ],
    },
    {
      id: 'status-pernikahan',
      name: 'Status Pernikahan',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'sp-1', label: 'Menikah', nilai: 500 },
        { id: 'sp-2', label: 'Cerai', nilai: 300 },
        { id: 'sp-3', label: 'Lajang', nilai: 200 },
      ],
    },
    {
      id: 'lama-tinggal',
      name: 'Lama Tinggal',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'lt-1', label: '5 - 10 Tahun', nilai: 500 },
        { id: 'lt-2', label: '1 - 5 Tahun', nilai: 300 },
        { id: 'lt-3', label: '< 1 Tahun', nilai: 150 },
      ],
    },
  ];
}

function createDefaultAgunanParams(): ScoringParameterItem[] {
  return [
    {
      id: 'akses-roda-4',
      name: 'Akses Jalan Roda 4',
      enabled: true,
      persentase: 10,
      options: [
        { id: 'ar-1', label: 'Ya', nilai: 400 },
        { id: 'ar-2', label: 'Tidak', nilai: 150 },
      ],
    },
    {
      id: 'kuburan',
      name: 'Terdapat Kuburan',
      enabled: true,
      persentase: 10,
      options: [
        { id: 'kb-1', label: 'Ya', nilai: 100 },
        { id: 'kb-2', label: 'Tidak', nilai: 400 },
      ],
    },
    {
      id: 'sutet',
      name: 'Terdapat Sutet',
      enabled: true,
      persentase: 10,
      options: [
        { id: 'st-1', label: 'Ya', nilai: 100 },
        { id: 'st-2', label: 'Tidak', nilai: 400 },
      ],
    },
    {
      id: 'sungai',
      name: 'Terdapat Sungai',
      enabled: true,
      persentase: 10,
      options: [
        { id: 'sg-1', label: 'Ya', nilai: 150 },
        { id: 'sg-2', label: 'Tidak', nilai: 400 },
      ],
    },
    {
      id: 'kepemilikan-aset',
      name: 'Kepemilikan Aset',
      enabled: true,
      persentase: 25,
      options: [
        { id: 'ka-1', label: 'Sendiri', nilai: 400 },
        { id: 'ka-2', label: 'Pasangan', nilai: 300 },
        { id: 'ka-3', label: 'Keluarga', nilai: 200 },
      ],
    },
    {
      id: 'proses-aset',
      name: 'Proses Aset',
      enabled: true,
      persentase: 20,
      options: [
        { id: 'pa-1', label: 'Take Over', nilai: 250 },
        { id: 'pa-2', label: 'On Hand', nilai: 400 },
      ],
    },
    {
      id: 'alamat-domisili',
      name: 'Alamat Domisili',
      enabled: true,
      persentase: 15,
      options: [
        { id: 'ad-1', label: 'Domisili', nilai: 400 },
        { id: 'ad-2', label: 'Tidak', nilai: 200 },
      ],
    },
  ];
}

function createDefaultMatrixCbi(): Record<string, RiskLevel> {
  const matrix: Record<string, RiskLevel> = {};
  for (let cbi = 1; cbi <= 6; cbi++) {
    for (let umum = 7; umum >= 1; umum--) {
      const score = cbi + umum;
      let risk: RiskLevel = 'Medium Risk';
      if (score >= 11) risk = 'Low Risk';
      else if (score >= 8) risk = 'Medium Risk';
      else if (score >= 6) risk = 'High Risk';
      else risk = 'Reject';
      matrix[`${cbi}_${umum}`] = risk;
    }
  }
  return matrix;
}

function createDefaultMatrixNonCbi(): Record<string, RiskLevel> {
  return {
    '7': 'Low Risk',
    '6': 'Low Risk',
    '5': 'Medium Risk',
    '4': 'Medium Risk',
    '3': 'High Risk',
    '2': 'Very High Risk',
    '1': 'Reject',
  };
}

export function createDefaultProfileConfig(
  type: 'NEW' | 'RO',
  hasCollateral: boolean
): ScoringProfileConfig {
  return {
    fatalScore: {
      maxLtvEnabled: hasCollateral,
      maxLtv: 70,
      dpdEnabled: type === 'RO',
      dpdDays: 7,
      tunggakanEnabled: type === 'RO',
      tunggakanCount: 3,
    },
    umumEnabled: true,
    umumParams: createDefaultUmumParams(),
    agunanEnabled: hasCollateral,
    agunanParams: createDefaultAgunanParams(),
    gunakanCreditBureau: true,
    cbiBands: [
      { level: 6, min: 701, max: 850 },
      { level: 5, min: 651, max: 700 },
      { level: 4, min: 601, max: 650 },
      { level: 3, min: 551, max: 600 },
      { level: 2, min: 501, max: 550 },
      { level: 1, min: 0, max: 500 },
    ],
    umumBands: [
      { level: 7, min: 481, max: 500 },
      { level: 6, min: 461, max: 480 },
      { level: 5, min: 441, max: 460 },
      { level: 4, min: 421, max: 440 },
      { level: 3, min: 401, max: 420 },
      { level: 2, min: 341, max: 400 },
      { level: 1, min: 0, max: 340 },
    ],
    agunanBands: [
      { level: 4, min: 321, max: 400 },
      { level: 3, min: 241, max: 320 },
      { level: 2, min: 161, max: 240 },
      { level: 1, min: 0, max: 160 },
    ],
    matrixCbi: createDefaultMatrixCbi(),
    matrixNonCbi: createDefaultMatrixNonCbi(),
    roMaxAgingPastdue: 3,
    roMaxAgingDays: 7,
    maksApprovalPlafon: [
      { agunanLevel: 4, persentase: 100 },
      { agunanLevel: 3, persentase: 85 },
      { agunanLevel: 2, persentase: 70 },
      { agunanLevel: 1, persentase: 50 },
    ],
  };
}

export function createDefaultProductScoring(
  productId: string,
  hasCollateral: boolean,
  configured = false
): ProductScoringConfig {
  return {
    productId,
    version: 'v1.0',
    configuredNew: configured,
    configuredRo: configured,
    updatedAt: '01/12/2025',
    profiles: {
      NEW: createDefaultProfileConfig('NEW', hasCollateral),
      RO: createDefaultProfileConfig('RO', hasCollateral),
    },
  };
}

export const INITIAL_SCORING_CONFIGS: Record<string, ProductScoringConfig> = {
  'prod-1': createDefaultProductScoring('prod-1', false, true),
  'prod-2': createDefaultProductScoring('prod-2', true, true),
  'prod-3': createDefaultProductScoring('prod-3', false, false),
  'prod-5': createDefaultProductScoring('prod-5', true, true),
};

export function calcParamFinalScore(param: ScoringParameterItem): number {
  if (!param.enabled || param.options.length === 0) return 0;
  const maxNilai = Math.max(...param.options.map((o) => o.nilai));
  return Math.round((maxNilai * param.persentase) / 100);
}

export function calcTotalPersentase(params: ScoringParameterItem[]): number {
  return params.reduce((sum, p) => sum + (p.enabled ? p.persentase : 0), 0);
}

export function calcTotalFinalScore(params: ScoringParameterItem[]): number {
  return params.reduce((sum, p) => sum + calcParamFinalScore(p), 0);
}
