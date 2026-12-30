export type ScoringProfileType = 'NEW' | 'RO';

export type RiskLevel =
  | ''
  | 'Low Risk'
  | 'Medium Risk'
  | 'High Risk'
  | 'Very High Risk'
  | 'Reject';

export interface ScoringRangeOption {
  id: string;
  label: string;
  nilai: number;
}

export interface ScoringParameterItem {
  id: string;
  name: string;
  subtitle?: string;
  enabled: boolean;
  persentase: number; // weight 0-100
  options: ScoringRangeOption[];
}

export interface ScoreCategoryBand {
  level: number;
  min: number;
  max: number;
}

export interface MaksApprovalPlafonRow {
  agunanLevel: number;
  persentase: number;
}

export interface ScoringProfileConfig {
  // Fatal Score
  fatalScore: {
    maxLtvEnabled: boolean;
    maxLtv: number; // %
    dpdEnabled: boolean; // RO only
    dpdDays: number; // Hari
    tunggakanEnabled: boolean; // RO only
    tunggakanCount: number; // Kali
  };
  // Parameter Skoring
  umumEnabled: boolean;
  umumParams: ScoringParameterItem[];
  agunanEnabled: boolean;
  agunanParams: ScoringParameterItem[];
  // Kategori Nilai Skor
  gunakanCreditBureau: boolean;
  cbiBands: ScoreCategoryBand[]; // levels 6..1
  umumBands: ScoreCategoryBand[]; // levels 7..1
  agunanBands: ScoreCategoryBand[]; // levels 4..1
  // Matrix Approval
  // CBI matrix key: `${cbiLevel}_${umumLevel}` -> RiskLevel
  matrixCbi: Record<string, RiskLevel>;
  // Non-CBI matrix key: `${umumLevel}` -> RiskLevel
  matrixNonCbi: Record<string, RiskLevel>;
  // RO Maksimal Aging note
  roMaxAgingPastdue: number; // e.g. 3x
  roMaxAgingDays: number; // e.g. 7 hari
  // Maks Approval Plafon per Agunan Level (4..1)
  maksApprovalPlafon: MaksApprovalPlafonRow[];
}

export interface ProductScoringConfig {
  productId: string;
  version: string;
  configuredNew: boolean;
  configuredRo: boolean;
  updatedAt: string;
  profiles: {
    NEW: ScoringProfileConfig;
    RO: ScoringProfileConfig;
  };
}
