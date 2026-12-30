export type StagingFitur = 'Pencairan' | 'Pelunasan';

export interface StagingApprovalRule {
  id: string;
  fitur: StagingFitur;
  // For Pencairan (numeric range)
  minNominal?: number;
  maxNominal?: number | null; // null means unbounded (e.g. > Rp500 Juta)
  // For Pelunasan (category label) or custom display override
  pelunasanKategori?: string;
  displayNominal?: string;
  checker: string;
  approvers: string[]; // [Approver 1, Approver 2, Approver 3, ...]
  updatedAt: string;
}
