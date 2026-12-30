import { StagingApprovalRule } from '../types/stagingApproval';

export const CHECKER_OPTIONS = [
  'Ana',
  'Budi',
  'Citra',
  'Dewi',
  'Eko',
];

export const APPROVER_OPTIONS = [
  'Ridwan',
  'Ridho',
  'Bambang',
  'Noto',
  'Hendra',
  'Sari',
  'Yusuf',
];

export const PELUNASAN_KATEGORI_OPTIONS = [
  'Normal (Sesuai Jadwal)',
  'Dipercepat (Ada Penalty)',
  'Dengan Diskon/Potongan',
  'Pelunasan Sebagian',
];

export const INITIAL_STAGING_APPROVALS: StagingApprovalRule[] = [
  {
    id: 'sa-1',
    fitur: 'Pencairan',
    minNominal: 0,
    maxNominal: 50000000,
    displayNominal: '< Rp50 Juta',
    checker: 'Ana',
    approvers: ['Ridwan'],
    updatedAt: '01/12/2025',
  },
  {
    id: 'sa-2',
    fitur: 'Pencairan',
    minNominal: 50000000,
    maxNominal: 500000000,
    displayNominal: 'Rp50 - 500 Juta',
    checker: 'Ana',
    approvers: ['Ridwan', 'Ridho'],
    updatedAt: '01/12/2025',
  },
  {
    id: 'sa-3',
    fitur: 'Pencairan',
    minNominal: 500000000,
    maxNominal: null,
    displayNominal: '> Rp500 Juta',
    checker: 'Ana',
    approvers: ['Ridho', 'Bambang'],
    updatedAt: '01/12/2025',
  },
  {
    id: 'sa-4',
    fitur: 'Pelunasan',
    pelunasanKategori: 'Normal (Sesuai Jadwal)',
    displayNominal: 'Normal (Sesuai Jadwal)',
    checker: 'Ana',
    approvers: [],
    updatedAt: '01/12/2025',
  },
  {
    id: 'sa-5',
    fitur: 'Pelunasan',
    pelunasanKategori: 'Dipercepat (Ada Penalty)',
    displayNominal: 'Dipercepat (Ada Penalty)',
    checker: 'Ana',
    approvers: ['Ridho'],
    updatedAt: '01/12/2025',
  },
  {
    id: 'sa-6',
    fitur: 'Pelunasan',
    pelunasanKategori: 'Dengan Diskon/Potongan',
    displayNominal: 'Dengan Diskon/Potongan',
    checker: 'Ana',
    approvers: ['Ridwan', 'Noto'],
    updatedAt: '01/12/2025',
  },
];

function formatCompactRp(amount: number): string {
  if (amount >= 1000000000) {
    const m = amount / 1000000000;
    return `Rp${Number.isInteger(m) ? m : m.toFixed(1).replace('.', ',')} Miliar`;
  }
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')} Juta`;
  }
  return `Rp${amount.toLocaleString('id-ID')}`;
}

export function getNominalDisplay(rule: StagingApprovalRule): string {
  if (rule.displayNominal) return rule.displayNominal;
  if (rule.fitur === 'Pelunasan') {
    return rule.pelunasanKategori || '-';
  }
  const min = rule.minNominal ?? 0;
  const max = rule.maxNominal;
  if (min === 0 && max && max > 0) {
    return `< ${formatCompactRp(max)}`;
  }
  if (min > 0 && (!max || max === 0)) {
    return `> ${formatCompactRp(min)}`;
  }
  if (min > 0 && max && max > 0) {
    return `${formatCompactRp(min)} - ${formatCompactRp(max)}`;
  }
  return '-';
}
