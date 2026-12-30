import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { MasterProduct } from '../../types/product';
import {
  ProductScoringConfig,
  RiskLevel,
  ScoringParameterItem,
  ScoringProfileConfig,
  ScoringProfileType,
} from '../../types/scoring';
import {
  calcParamFinalScore,
  calcTotalFinalScore,
  calcTotalPersentase,
  RISK_LEVEL_OPTIONS,
} from '../../data/mockScoring';
import {
  formatRupiah,
  getProductJaminanSummary,
  getProductTenorSummary,
} from '../../data/mockProducts';
import { CustomSelect, DarkCheckbox, NumberStepperInput } from '../FormPrimitives';

interface ScoringFormProps {
  product: MasterProduct;
  initialConfig: ProductScoringConfig;
  onCancel: () => void;
  onSubmitRequest: (config: ProductScoringConfig) => void;
  onValidationError: (msg: string) => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  '': 'bg-white text-[#71717A] border-[#E4E4E7]',
  'Low Risk': 'bg-[#E8FAF0] text-[#15803D] border-[#86EFAC]',
  'Medium Risk': 'bg-[#FEF9C3] text-[#A16207] border-[#FDE047]',
  'High Risk': 'bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]',
  'Very High Risk': 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]',
  Reject: 'bg-[#F9EBEE] text-[#AD152E] border-[#F2B8C2]',
};

export const ScoringForm: React.FC<ScoringFormProps> = ({
  product,
  initialConfig,
  onCancel,
  onSubmitRequest,
  onValidationError,
}) => {
  const [activeProfile, setActiveProfile] = useState<ScoringProfileType>('NEW');
  const [draft, setDraft] = useState<ProductScoringConfig>(() =>
    JSON.parse(JSON.stringify(initialConfig))
  );

  // Collapsible sections so the long Figma form stays easy to navigate
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    fatal: true,
    param: true,
    kategori: true,
    matrix: true,
    plafon: true,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const profile = draft.profiles[activeProfile];

  const updateProfile = (patch: Partial<ScoringProfileConfig>) => {
    setDraft((prev) => ({
      ...prev,
      profiles: {
        ...prev.profiles,
        [activeProfile]: {
          ...prev.profiles[activeProfile],
          ...patch,
        },
      },
    }));
  };

  const updateParamItem = (
    group: 'umumParams' | 'agunanParams',
    paramId: string,
    patch: Partial<ScoringParameterItem>
  ) => {
    updateProfile({
      [group]: profile[group].map((p) =>
        p.id === paramId ? { ...p, ...patch } : p
      ),
    });
  };

  const updateOptionNilai = (
    group: 'umumParams' | 'agunanParams',
    paramId: string,
    optId: string,
    nilai: number
  ) => {
    updateProfile({
      [group]: profile[group].map((p) =>
        p.id === paramId
          ? {
              ...p,
              options: p.options.map((o) =>
                o.id === optId ? { ...o, nilai } : o
              ),
            }
          : p
      ),
    });
  };

  const updateBand = (
    key: 'cbiBands' | 'umumBands' | 'agunanBands',
    level: number,
    field: 'min' | 'max',
    val: number
  ) => {
    updateProfile({
      [key]: profile[key].map((b) =>
        b.level === level ? { ...b, [field]: val } : b
      ),
    });
  };

  const copyFromOtherProfile = () => {
    const sourceKey: ScoringProfileType = activeProfile === 'NEW' ? 'RO' : 'NEW';
    const copied: ScoringProfileConfig = JSON.parse(
      JSON.stringify(draft.profiles[sourceKey])
    );
    // Keep RO-specific fatal toggles appropriate
    if (activeProfile === 'NEW') {
      copied.fatalScore.dpdEnabled = false;
      copied.fatalScore.tunggakanEnabled = false;
    } else {
      copied.fatalScore.dpdEnabled = true;
      copied.fatalScore.tunggakanEnabled = true;
    }
    updateProfile(copied);
  };

  const umumTotalWeight = calcTotalPersentase(profile.umumParams);
  const umumTotalScore = calcTotalFinalScore(profile.umumParams);
  const agunanTotalWeight = calcTotalPersentase(profile.agunanParams);
  const agunanTotalScore = calcTotalFinalScore(profile.agunanParams);

  const validateProfile = (type: ScoringProfileType): string | null => {
    const p = draft.profiles[type];
    if (p.umumEnabled) {
      const w = calcTotalPersentase(p.umumParams);
      if (w !== 100) {
        return `Total persentase Umum Skor pada tab ${type} harus 100% (saat ini ${w}%).`;
      }
    }
    if (p.agunanEnabled) {
      const w = calcTotalPersentase(p.agunanParams);
      if (w !== 100) {
        return `Total persentase Agunan Skor pada tab ${type} harus 100% (saat ini ${w}%).`;
      }
    }
    return null;
  };

  const handlePrimaryAction = () => {
    if (activeProfile === 'NEW') {
      const err = validateProfile('NEW');
      if (err) {
        onValidationError(err);
        return;
      }
      setActiveProfile('RO');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validate both NEW & RO before saving
    const errNew = validateProfile('NEW');
    if (errNew) {
      setActiveProfile('NEW');
      onValidationError(errNew);
      return;
    }
    const errRo = validateProfile('RO');
    if (errRo) {
      onValidationError(errRo);
      return;
    }

    onSubmitRequest({
      ...draft,
      configuredNew: true,
      configuredRo: true,
    });
  };

  const handleSecondaryAction = () => {
    if (activeProfile === 'NEW') {
      onCancel();
    } else {
      setActiveProfile('NEW');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderScoringTable = (
    group: 'umumParams' | 'agunanParams',
    params: ScoringParameterItem[],
    totalWeight: number,
    totalScore: number,
    isAgunan = false
  ) => {
    const weightValid = totalWeight === 100;

    return (
      <div className="rounded-[14px] border border-[#E4E4E7] bg-white p-3.5 overflow-x-auto">
        <div className="min-w-[780px] space-y-2.5">
          {/* Header */}
          <div
            className={`grid ${
              isAgunan
                ? 'grid-cols-[1.15fr_1fr_1fr_140px_110px]'
                : 'grid-cols-[1.2fr_1fr_1fr_140px_110px]'
            } gap-3 bg-[#F4F4F5] rounded-[8px] px-3.5 py-2.5 text-[11px] font-semibold uppercase text-[#71717A]`}
          >
            <span>{isAgunan ? 'DETAIL AGUNAN' : 'PARAMETER'}</span>
            <span>RANGE KATEGORI</span>
            <span>NILAI</span>
            <span className="text-center">PERSENTASE</span>
            <span className="text-center">FINAL SKOR</span>
          </div>

          {/* Parameter Rows */}
          <div className="divide-y divide-[#F4F4F5]">
            {params.map((param) => {
              const finalScore = calcParamFinalScore(param);
              return (
                <div
                  key={param.id}
                  className={`py-3 px-2 grid grid-cols-[1.2fr_1fr_1fr_140px_110px] gap-3 items-stretch transition-opacity ${
                    param.enabled ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  {/* Parameter Name + Checkbox */}
                  <div className="pt-1 pr-2">
                    <DarkCheckbox
                      checked={param.enabled}
                      onChange={(v) =>
                        updateParamItem(group, param.id, { enabled: v })
                      }
                      label={param.name}
                    />
                    {param.subtitle && (
                      <p className="text-[11px] text-[#71717A] pl-7 mt-0.5 leading-snug">
                        {param.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Range Kategori pills */}
                  <div className="space-y-2">
                    {param.options.map((opt) => (
                      <div
                        key={opt.id}
                        className="h-[40px] px-3 rounded-[10px] bg-[#F4F4F5] text-[12px] text-[#27272A] flex items-center justify-center text-center font-medium"
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>

                  {/* Nilai inputs */}
                  <div className="space-y-2">
                    {param.options.map((opt) => (
                      <NumberStepperInput
                        key={opt.id}
                        compact
                        value={opt.nilai}
                        step={50}
                        min={0}
                        max={1000}
                        onChange={(v) =>
                          updateOptionNilai(group, param.id, opt.id, v)
                        }
                      />
                    ))}
                  </div>

                  {/* Persentase (Bobot) */}
                  <div className="flex items-center">
                    <NumberStepperInput
                      compact
                      suffix="%"
                      value={param.persentase}
                      step={5}
                      min={0}
                      max={100}
                      hasError={param.enabled && !weightValid}
                      onChange={(v) =>
                        updateParamItem(group, param.id, { persentase: v })
                      }
                    />
                  </div>

                  {/* Final Skor (auto-calculated) */}
                  <div className="rounded-[10px] bg-[#F4F4F5] flex items-center justify-center text-[14px] font-semibold text-[#27272A] tabular-nums">
                    {finalScore}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Total Footer Row */}
          <div className="pt-3 border-t border-[#E4E4E7] grid grid-cols-[1.2fr_1fr_1fr_140px_110px] gap-3 items-center px-2">
            <div className="col-span-3 flex items-center gap-2 text-[13px] font-semibold text-[#27272A]">
              <span>TOTAL</span>
              {weightValid ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] bg-[#E8FAF0] px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Bobot valid (100%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#AD152E] bg-[#F9EBEE] px-2 py-0.5 rounded-full">
                  <AlertCircle className="w-3 h-3" />
                  Total bobot harus 100% (kurang/lebih {100 - totalWeight}%)
                </span>
              )}
            </div>
            <div
              className={`h-[40px] rounded-[10px] flex items-center justify-center text-[13px] font-bold tabular-nums ${
                weightValid
                  ? 'bg-[#E8FAF0] text-[#15803D]'
                  : 'bg-[#F9EBEE] text-[#AD152E]'
              }`}
            >
              {totalWeight}%
            </div>
            <div className="h-[40px] rounded-[10px] bg-[#F4F4F5] flex items-center justify-center text-[13px] font-bold text-[#27272A] tabular-nums">
              {totalScore}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-5 md:p-6 flex-1 space-y-5">
        {/* Header & Breadcrumb */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#27272A] leading-8">
              Skoring Parameter
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px]">
              <span className="text-[#71717A]">Produk</span>
              <span className="text-[#A1A1AA]">/</span>
              <button
                type="button"
                onClick={onCancel}
                className="text-[#71717A] hover:text-[#27272A] transition-colors cursor-pointer"
              >
                Skoring Parameter
              </button>
              <span className="text-[#A1A1AA]">/</span>
              <span className="text-[#AD152E] font-medium">
                {product.namaProduk}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={copyFromOtherProfile}
            className="h-[38px] px-3.5 rounded-[10px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[12px] font-medium text-[#27272A] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-[#52525B]" />
            <span>
              Salin Konfigurasi dari {activeProfile === 'NEW' ? 'RO' : 'NEW'}
            </span>
          </button>
        </div>

        {/* Product Context Strip */}
        <div className="rounded-[12px] bg-[#F9EBEE] border border-[#F2D2D8] px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[12px] text-[#27272A]">
          <span className="font-semibold text-[#AD152E]">
            {product.namaProduk}
          </span>
          <span>
            Plafon:{' '}
            <strong>
              {formatRupiah(product.minPlafon)} – {formatRupiah(product.maxPlafon)}
            </strong>
          </span>
          <span>
            Tenor: <strong>{getProductTenorSummary(product)}</strong>
          </span>
          <span>
            Jaminan: <strong>{getProductJaminanSummary(product)}</strong>
          </span>
          <span className="ml-auto font-mono text-[11px] bg-white/80 px-2 py-0.5 rounded-md text-[#AD152E]">
            Versi {draft.version}
          </span>
        </div>

        {/* Segmented Tab Bar: NEW | RO */}
        <div className="bg-[#F4F4F5] p-1 rounded-[12px] grid grid-cols-2 gap-1">
          {(['NEW', 'RO'] as ScoringProfileType[]).map((tab) => {
            const isActive = activeProfile === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveProfile(tab)}
                className={`py-2.5 px-4 rounded-[10px] text-[13px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#27272A] text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#27272A]'
                }`}
              >
                {tab === 'NEW' ? 'NEW (Debitur Baru)' : 'RO (Repeat Order)'}
              </button>
            );
          })}
        </div>

        {/* SECTION 1: FATAL SCORE */}
        <section className="bg-white rounded-[16px] border border-[#E4E4E7] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('fatal')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <div>
              <h2 className="text-[15px] font-semibold text-[#27272A]">
                Fatal Score
              </h2>
              <p className="text-[12px] text-[#71717A]">
                Batas auto-reject sebelum masuk perhitungan skor kredit
              </p>
            </div>
            {openSections.fatal ? (
              <ChevronUp className="w-4 h-4 text-[#71717A]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#71717A]" />
            )}
          </button>

          {openSections.fatal && (
            <div className="px-5 pb-5 pt-1 border-t border-[#F4F4F5] space-y-4">
              {activeProfile === 'RO' && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3 items-center pt-3">
                    <DarkCheckbox
                      checked={profile.fatalScore.dpdEnabled}
                      onChange={(v) =>
                        updateProfile({
                          fatalScore: { ...profile.fatalScore, dpdEnabled: v },
                        })
                      }
                      label="DPD (Days Past Due)"
                    />
                    <div className="max-w-[360px]">
                      <NumberStepperInput
                        suffix="Hari"
                        value={profile.fatalScore.dpdDays}
                        step={1}
                        min={0}
                        onChange={(v) =>
                          updateProfile({
                            fatalScore: { ...profile.fatalScore, dpdDays: v },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3 items-center">
                    <DarkCheckbox
                      checked={profile.fatalScore.tunggakanEnabled}
                      onChange={(v) =>
                        updateProfile({
                          fatalScore: {
                            ...profile.fatalScore,
                            tunggakanEnabled: v,
                          },
                        })
                      }
                      label="Tunggakan"
                    />
                    <div className="max-w-[360px]">
                      <NumberStepperInput
                        suffix="Kali"
                        value={profile.fatalScore.tunggakanCount}
                        step={1}
                        min={0}
                        onChange={(v) =>
                          updateProfile({
                            fatalScore: {
                              ...profile.fatalScore,
                              tunggakanCount: v,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-3 items-center pt-2">
                <DarkCheckbox
                  checked={profile.fatalScore.maxLtvEnabled}
                  onChange={(v) =>
                    updateProfile({
                      fatalScore: { ...profile.fatalScore, maxLtvEnabled: v },
                    })
                  }
                  label="Max LTV"
                />
                <div className="max-w-[360px]">
                  <NumberStepperInput
                    suffix="%"
                    value={profile.fatalScore.maxLtv}
                    step={5}
                    min={0}
                    max={100}
                    onChange={(v) =>
                      updateProfile({
                        fatalScore: { ...profile.fatalScore, maxLtv: v },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: PARAMETER SKORING (Umum Skor & Agunan Skor) */}
        <section className="bg-white rounded-[16px] border border-[#E4E4E7] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('param')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <div>
              <h2 className="text-[15px] font-semibold text-[#27272A]">
                Parameter Skoring
              </h2>
              <p className="text-[12px] text-[#71717A]">
                Konfigurasi nilai kategori dan bobot persentase (total bobot wajib 100%)
              </p>
            </div>
            {openSections.param ? (
              <ChevronUp className="w-4 h-4 text-[#71717A]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#71717A]" />
            )}
          </button>

          {openSections.param && (
            <div className="px-5 pb-5 pt-3 border-t border-[#F4F4F5] space-y-6">
              {/* Umum Skor */}
              <div className="space-y-3">
                <DarkCheckbox
                  checked={profile.umumEnabled}
                  onChange={(v) => updateProfile({ umumEnabled: v })}
                  label="Umum Skor"
                />
                {profile.umumEnabled &&
                  renderScoringTable(
                    'umumParams',
                    profile.umumParams,
                    umumTotalWeight,
                    umumTotalScore,
                    false
                  )}
              </div>

              {/* Agunan Skor */}
              <div className="space-y-3 pt-2 border-t border-[#F4F4F5]">
                <div className="flex flex-wrap items-center gap-3">
                  <DarkCheckbox
                    checked={profile.agunanEnabled}
                    onChange={(v) => updateProfile({ agunanEnabled: v })}
                    label="Agunan Skor"
                  />
                  {!product.terdapatJaminan && (
                    <span className="text-[11px] italic text-[#71717A]">
                      (Produk ini tanpa jaminan — Agunan Skor bersifat opsional)
                    </span>
                  )}
                </div>
                {profile.agunanEnabled &&
                  renderScoringTable(
                    'agunanParams',
                    profile.agunanParams,
                    agunanTotalWeight,
                    agunanTotalScore,
                    true
                  )}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 3: KATEGORI NILAI SKOR */}
        <section className="bg-white rounded-[16px] border border-[#E4E4E7] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('kategori')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <div>
              <h2 className="text-[15px] font-semibold text-[#27272A]">
                Kategori Nilai Skor
              </h2>
              <p className="text-[12px] text-[#71717A]">
                Rentang Min–Max tiap kategori skor (otomatis tersinkron ke header Matrix Approval)
              </p>
            </div>
            {openSections.kategori ? (
              <ChevronUp className="w-4 h-4 text-[#71717A]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#71717A]" />
            )}
          </button>

          {openSections.kategori && (
            <div className="px-5 pb-5 pt-3 border-t border-[#F4F4F5] space-y-4">
              <DarkCheckbox
                checked={profile.gunakanCreditBureau}
                onChange={(v) => updateProfile({ gunakanCreditBureau: v })}
                label="Gunakan Credit Bureau (CBI)"
              />

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                {/* CBI Skoring */}
                {profile.gunakanCreditBureau && (
                  <div className="rounded-[14px] border border-[#E4E4E7] p-3.5 space-y-2.5">
                    <div className="grid grid-cols-[64px_1fr] bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                      <span>KATEGORI</span>
                      <span className="text-center">CBI SKORING</span>
                    </div>
                    {profile.cbiBands.map((band) => (
                      <div
                        key={band.level}
                        className="grid grid-cols-[44px_1fr_1fr] gap-2 items-center"
                      >
                        <span className="text-[13px] font-semibold text-center text-[#27272A]">
                          {band.level}
                        </span>
                        <NumberStepperInput
                          compact
                          label="Min."
                          value={band.min}
                          step={10}
                          onChange={(v) =>
                            updateBand('cbiBands', band.level, 'min', v)
                          }
                        />
                        <NumberStepperInput
                          compact
                          label="Max."
                          value={band.max}
                          step={10}
                          onChange={(v) =>
                            updateBand('cbiBands', band.level, 'max', v)
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Umum Skor */}
                <div className="rounded-[14px] border border-[#E4E4E7] p-3.5 space-y-2.5">
                  <div className="grid grid-cols-[64px_1fr] bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                    <span>KATEGORI</span>
                    <span className="text-center">UMUM SKOR</span>
                  </div>
                  {profile.umumBands.map((band) => (
                    <div
                      key={band.level}
                      className="grid grid-cols-[44px_1fr_1fr] gap-2 items-center"
                    >
                      <span className="text-[13px] font-semibold text-center text-[#27272A]">
                        {band.level}
                      </span>
                      <NumberStepperInput
                        compact
                        label="Min."
                        value={band.min}
                        step={10}
                        onChange={(v) =>
                          updateBand('umumBands', band.level, 'min', v)
                        }
                      />
                      <NumberStepperInput
                        compact
                        label="Max."
                        value={band.max}
                        step={10}
                        onChange={(v) =>
                          updateBand('umumBands', band.level, 'max', v)
                        }
                      />
                    </div>
                  ))}
                </div>

                {/* Agunan Skor */}
                {profile.agunanEnabled && (
                  <div className="rounded-[14px] border border-[#E4E4E7] p-3.5 space-y-2.5">
                    <div className="grid grid-cols-[64px_1fr] bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                      <span>KATEGORI</span>
                      <span className="text-center">AGUNAN SKOR</span>
                    </div>
                    {profile.agunanBands.map((band) => (
                      <div
                        key={band.level}
                        className="grid grid-cols-[44px_1fr_1fr] gap-2 items-center"
                      >
                        <span className="text-[13px] font-semibold text-center text-[#27272A]">
                          {band.level}
                        </span>
                        <NumberStepperInput
                          compact
                          label="Min."
                          value={band.min}
                          step={10}
                          onChange={(v) =>
                            updateBand('agunanBands', band.level, 'min', v)
                          }
                        />
                        <NumberStepperInput
                          compact
                          label="Max."
                          value={band.max}
                          step={10}
                          onChange={(v) =>
                            updateBand('agunanBands', band.level, 'max', v)
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 4: MATRIX APPROVAL (CBI & Non-CBI) */}
        <section className="bg-white rounded-[16px] border border-[#E4E4E7] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('matrix')}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAFAFA] cursor-pointer"
          >
            <div>
              <h2 className="text-[15px] font-semibold text-[#27272A]">
                Matrix Approval {activeProfile === 'NEW' ? 'New Debitur' : 'RO'}
              </h2>
              <p className="text-[12px] text-[#71717A]">
                Pemetaan tingkat risiko berdasarkan kombinasi skor Umum &amp; CBI / Non-CBI
              </p>
            </div>
            {openSections.matrix ? (
              <ChevronUp className="w-4 h-4 text-[#71717A]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#71717A]" />
            )}
          </button>

          {openSections.matrix && (
            <div className="px-5 pb-5 pt-3 border-t border-[#F4F4F5] space-y-6">
              {/* RO Maksimal Aging banner */}
              {activeProfile === 'RO' && (
                <div className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex flex-wrap items-center gap-3 text-[12px] text-[#991B1B]">
                  <ShieldAlert className="w-4 h-4 text-[#AD152E] shrink-0" />
                  <span className="font-semibold">MAKSIMAL AGING:</span>
                  <span>
                    Fatal Score : Pastdue{' '}
                    <strong>{profile.roMaxAgingPastdue}x</strong> (dari total
                    Tenor) dan Keterlambatan ≥{' '}
                    <strong>{profile.roMaxAgingDays} hari</strong>
                  </span>
                </div>
              )}

              {/* Matrix CBI (2D Grid) */}
              {profile.gunakanCreditBureau && (
                <div className="space-y-2.5">
                  <h3 className="text-[13px] font-semibold text-[#27272A]">
                    Matrix Approval {activeProfile === 'NEW' ? 'New Debitur' : 'RO'} (CBI)
                  </h3>
                  <div className="rounded-[14px] border border-[#E4E4E7] p-3 overflow-x-auto">
                    <table className="w-full min-w-[920px] border-separate border-spacing-1.5 text-[12px]">
                      <thead>
                        <tr>
                          <th className="bg-[#F4F4F5] rounded-[8px] px-2.5 py-2 text-left text-[11px] font-semibold text-[#71717A] w-[140px]">
                            CBI \ UMUM
                          </th>
                          {profile.umumBands.map((ub) => (
                            <th
                              key={ub.level}
                              className="bg-[#F4F4F5] rounded-[8px] px-2 py-2 text-center"
                            >
                              <div className="text-[12px] font-bold text-[#27272A]">
                                {ub.level}
                              </div>
                              <div className="text-[10px] font-normal text-[#71717A]">
                                {ub.min === 0 ? `≤ ${ub.max}` : `${ub.min} – ${ub.max}`}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[1, 2, 3, 4, 5, 6].map((cbiLevel) => {
                          const cbiBand = profile.cbiBands.find(
                            (b) => b.level === cbiLevel
                          );
                          return (
                            <tr key={cbiLevel}>
                              <td className="bg-[#F4F4F5] rounded-[8px] px-2.5 py-2 font-semibold text-[#27272A]">
                                <div>CBI {cbiLevel}</div>
                                {cbiBand && (
                                  <div className="text-[10px] font-normal text-[#71717A]">
                                    {cbiBand.min} – {cbiBand.max}
                                  </div>
                                )}
                              </td>
                              {profile.umumBands.map((ub) => {
                                const cellKey = `${cbiLevel}_${ub.level}`;
                                const val = profile.matrixCbi[cellKey] ?? '';
                                return (
                                  <td key={cellKey}>
                                    <CustomSelect
                                      size="xs"
                                      value={val}
                                      placeholder="Pilih Risiko"
                                      menuAlign={ub.level <= 2 ? 'right' : 'left'}
                                      triggerClassName={`font-medium ${RISK_STYLES[val]}`}
                                      onChange={(nextVal) =>
                                        updateProfile({
                                          matrixCbi: {
                                            ...profile.matrixCbi,
                                            [cellKey]: nextVal as RiskLevel,
                                          },
                                        })
                                      }
                                      options={[
                                        { value: '', label: 'Pilih Risiko' },
                                        ...RISK_LEVEL_OPTIONS.map((r) => ({
                                          value: r,
                                          label: r,
                                        })),
                                      ]}
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Matrix Non-CBI */}
              <div className="space-y-2.5">
                <h3 className="text-[13px] font-semibold text-[#27272A]">
                  Matrix Approval {activeProfile === 'NEW' ? 'New Debitur' : 'RO'} (Non CBI)
                </h3>
                <div className="rounded-[14px] border border-[#E4E4E7] p-3.5 max-w-[540px] space-y-2">
                  <div className="grid grid-cols-[90px_1fr_1fr] gap-2.5 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                    <span>KATEGORI</span>
                    <span>UMUM SKOR</span>
                    <span>LABEL RISIKO</span>
                  </div>
                  {profile.umumBands.map((ub) => {
                    const val = profile.matrixNonCbi[String(ub.level)] ?? '';
                    return (
                      <div
                        key={ub.level}
                        className="grid grid-cols-[90px_1fr_1fr] gap-2.5 items-center"
                      >
                        <div className="h-[40px] rounded-[10px] bg-[#F4F4F5] flex items-center justify-center text-[13px] font-semibold text-[#27272A]">
                          {ub.level}
                        </div>
                        <div className="h-[40px] rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-3 flex items-center text-[12px] text-[#52525B] tabular-nums">
                          {ub.min === 0 ? `≤ ${ub.max}` : `${ub.min} – ${ub.max}`}
                        </div>
                        <CustomSelect
                          value={val}
                          placeholder="Pilih Risiko"
                          triggerClassName={`font-medium ${RISK_STYLES[val]}`}
                          onChange={(nextVal) =>
                            updateProfile({
                              matrixNonCbi: {
                                ...profile.matrixNonCbi,
                                [String(ub.level)]: nextVal as RiskLevel,
                              },
                            })
                          }
                          options={[
                            { value: '', label: 'Pilih Risiko' },
                            ...RISK_LEVEL_OPTIONS.map((r) => ({
                              value: r,
                              label: r,
                            })),
                          ]}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 5: MAKS APPROVAL PLAFON */}
        {profile.agunanEnabled && (
          <section className="bg-white rounded-[16px] border border-[#E4E4E7] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('plafon')}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FAFAFA] cursor-pointer"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-[#27272A]">
                  Maks Approval Plafon
                </h2>
                <p className="text-[12px] text-[#71717A]">
                  Persentase plafon maksimal yang disetujui berdasarkan Kategori Skor Agunan
                </p>
              </div>
              {openSections.plafon ? (
                <ChevronUp className="w-4 h-4 text-[#71717A]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#71717A]" />
              )}
            </button>

            {openSections.plafon && (
              <div className="px-5 pb-5 pt-3 border-t border-[#F4F4F5]">
                <div className="rounded-[14px] border border-[#E4E4E7] p-3.5 max-w-[460px] space-y-2.5">
                  <div className="grid grid-cols-[120px_1fr] gap-3 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                    <span>KATEGORI SKOR</span>
                    <span>PERSENTASE</span>
                  </div>
                  {profile.maksApprovalPlafon.map((row) => (
                    <div
                      key={row.agunanLevel}
                      className="grid grid-cols-[120px_1fr] gap-3 items-center"
                    >
                      <div className="h-[44px] rounded-[10px] bg-[#F4F4F5] flex items-center justify-center text-[13px] font-semibold text-[#27272A]">
                        {row.agunanLevel}
                      </div>
                      <NumberStepperInput
                        compact
                        suffix="%"
                        value={row.persentase}
                        step={5}
                        min={0}
                        max={100}
                        onChange={(v) =>
                          updateProfile({
                            maksApprovalPlafon: profile.maksApprovalPlafon.map(
                              (r) =>
                                r.agunanLevel === row.agunanLevel
                                  ? { ...r, persentase: v }
                                  : r
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Sticky Bottom Action Footer */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-[#E4E4E7] px-6 py-4 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleSecondaryAction}
          className="h-[44px] px-6 rounded-[12px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[14px] font-medium transition-colors cursor-pointer"
        >
          {activeProfile === 'NEW' ? 'Batal' : 'Kembali'}
        </button>
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="h-[44px] px-6 rounded-[12px] bg-[#AD152E] hover:bg-[#931126] text-white text-[14px] font-medium transition-colors cursor-pointer"
        >
          {activeProfile === 'NEW' ? 'Selanjutnya' : 'Simpan Skoring'}
        </button>
      </div>
    </div>
  );
};
