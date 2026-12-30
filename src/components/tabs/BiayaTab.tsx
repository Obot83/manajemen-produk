import React from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import {
  FeeConfig,
  FeeMode,
  FeeRangeSubType,
  FeeUnit,
  MasterProduct,
  StandardTambahanRow,
  StandardWajibRow,
  TieredFeeRow,
} from '../../types/product';
import {
  AVAILABLE_BIAYA_OPTIONS,
  createDefaultFeeConfig,
  TENOR_OPTIONS,
} from '../../data/mockProducts';
import {
  ChipMultiSelect,
  CustomSelect,
  DarkCheckbox,
  DarkRadio,
  NumberStepperInput,
} from '../FormPrimitives';

interface BiayaTabProps {
  product: MasterProduct;
  onChange: (updated: MasterProduct) => void;
  errors?: Record<string, string>;
}

const OPERATOR_OPTIONS: StandardTambahanRow['operator'][] = [
  '< Kurang dari',
  '<= Kurang dari sama dengan',
  '>= Lebih dari sama dengan',
  '> Lebih dari',
];

export const BiayaTab: React.FC<BiayaTabProps> = ({
  product,
  onChange,
  errors = {},
}) => {
  const handleSelectedBiayaChange = (nextSelected: string[]) => {
    const nextConfigs = { ...product.biayaConfigs };
    nextSelected.forEach((name) => {
      if (!nextConfigs[name]) {
        nextConfigs[name] = createDefaultFeeConfig(name);
      }
    });
    onChange({
      ...product,
      selectedBiaya: nextSelected,
      biayaConfigs: nextConfigs,
    });
  };

  const updateFee = (name: string, patch: Partial<FeeConfig>) => {
    const current = product.biayaConfigs[name] ?? createDefaultFeeConfig(name);
    onChange({
      ...product,
      biayaConfigs: {
        ...product.biayaConfigs,
        [name]: { ...current, ...patch },
      },
    });
  };

  const tenorOptionsForFee =
    product.tenors.length > 0 ? product.tenors : TENOR_OPTIONS;

  const renderFeeSection = (feeName: string) => {
    const fee = product.biayaConfigs[feeName] ?? createDefaultFeeConfig(feeName);

    const updateWajib = (rowId: string, patch: Partial<StandardWajibRow>) => {
      updateFee(feeName, {
        standardWajib: fee.standardWajib.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      });
    };

    const addWajib = () => {
      updateFee(feeName, {
        standardWajib: [
          ...fee.standardWajib,
          { id: `w-${Date.now()}`, tenors: [6, 12], biaya: 2.5, unit: 'percent' },
        ],
      });
    };

    const removeWajib = (rowId: string) => {
      if (fee.standardWajib.length <= 1) return;
      updateFee(feeName, {
        standardWajib: fee.standardWajib.filter((r) => r.id !== rowId),
      });
    };

    const updateTambahan = (rowId: string, patch: Partial<StandardTambahanRow>) => {
      updateFee(feeName, {
        standardTambahan: fee.standardTambahan.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      });
    };

    const addTambahan = () => {
      updateFee(feeName, {
        standardTambahan: [
          ...fee.standardTambahan,
          {
            id: `t-${Date.now()}`,
            operator: '< Kurang dari',
            plafon: 90000,
            tambahanBiaya: 2.5,
            unit: 'percent',
          },
        ],
      });
    };

    const removeTambahan = (rowId: string) => {
      // Tambahan is optional, allow deleting down to 0 rows
      updateFee(feeName, {
        standardTambahan: fee.standardTambahan.filter((r) => r.id !== rowId),
      });
    };

    const updateTiered = (rowId: string, patch: Partial<TieredFeeRow>) => {
      updateFee(feeName, {
        tieredRows: fee.tieredRows.map((r) =>
          r.id === rowId ? { ...r, ...patch } : r
        ),
      });
    };

    const addTiered = () => {
      updateFee(feeName, {
        tieredRows: [
          ...fee.tieredRows,
          {
            id: `tr-${Date.now()}`,
            tenors: [6, 12],
            minPlafon: 90000,
            maxPlafon: 90000,
            biaya: 90000,
            tambahanOpsional: 2.5,
          },
        ],
      });
    };

    const removeTiered = (rowId: string) => {
      if (fee.tieredRows.length <= 1) return;
      updateFee(feeName, {
        tieredRows: fee.tieredRows.filter((r) => r.id !== rowId),
      });
    };

    return (
      <div key={feeName} className="space-y-4">
        {/* Top Row: Label + Mode Radio (Free / Fixed / Range) */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
          <label className="text-[13px] font-medium text-[#27272A] pt-0.5">
            {feeName}
          </label>

          <div className="space-y-3">
            {/* Mode selection */}
            <div className="flex flex-wrap items-center gap-6">
              {(['free', 'fixed', 'range'] as FeeMode[]).map((m) => (
                <DarkRadio
                  key={m}
                  checked={fee.mode === m}
                  onChange={() => updateFee(feeName, { mode: m })}
                  label={m === 'free' ? 'Free' : m === 'fixed' ? 'Fixed' : 'Range'}
                />
              ))}
            </div>

            {/* Fixed sub-controls */}
            {fee.mode === 'fixed' && (
              <div className="space-y-3 max-w-[460px]">
                <div className="flex items-center gap-6">
                  {(['rp', 'percent'] as FeeUnit[]).map((u) => (
                    <DarkRadio
                      key={u}
                      checked={fee.unit === u}
                      onChange={() => updateFee(feeName, { unit: u })}
                      label={u === 'rp' ? 'Rp' : '%'}
                    />
                  ))}
                </div>

                <NumberStepperInput
                  prefix={fee.unit === 'rp' ? 'Rp' : undefined}
                  suffix={fee.unit === 'percent' ? '%' : undefined}
                  value={fee.fixedValue}
                  step={fee.unit === 'rp' ? 10000 : 0.1}
                  max={fee.unit === 'percent' ? 100 : undefined}
                  onChange={(v) => updateFee(feeName, { fixedValue: v })}
                />
              </div>
            )}

            {/* Range sub-type selection (Standard / Tiered) */}
            {fee.mode === 'range' && (
              <div className="flex items-center gap-6">
                {(['standard', 'tiered'] as FeeRangeSubType[]).map((sub) => (
                  <DarkRadio
                    key={sub}
                    checked={fee.rangeSubType === sub}
                    onChange={() => updateFee(feeName, { rangeSubType: sub })}
                    label={sub === 'standard' ? 'Standard' : 'Tiered'}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Range -> Standard (Wajib + Tambahan Opsional side-by-side cards) */}
        {fee.mode === 'range' && fee.rangeSubType === 'standard' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {/* Left Card: Wajib */}
            <div>
              <div className="text-[13px] font-medium text-[#27272A] mb-2">Wajib</div>
              <div className="rounded-[14px] border border-[#E4E4E7] bg-white p-3.5 space-y-3">
                <div className="grid grid-cols-[1fr_1fr_40px] gap-2.5 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                  <span>TENOR</span>
                  <span>BIAYA</span>
                  <span />
                </div>

                <div className="space-y-2.5">
                  {fee.standardWajib.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-[1fr_1fr_40px] gap-2.5 items-center"
                    >
                      <ChipMultiSelect
                        compact
                        selected={row.tenors}
                        options={tenorOptionsForFee}
                        onChange={(next) =>
                          updateWajib(row.id, {
                            tenors: [...next].sort((a, b) => a - b),
                          })
                        }
                      />
                      <div className="flex items-center gap-1.5">
                        <NumberStepperInput
                          compact
                          prefix={row.unit === 'rp' ? 'Rp' : undefined}
                          suffix={row.unit === 'percent' ? '%' : undefined}
                          value={row.biaya}
                          step={row.unit === 'rp' ? 10000 : 0.1}
                          onChange={(v) => updateWajib(row.id, { biaya: v })}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateWajib(row.id, {
                              unit: row.unit === 'percent' ? 'rp' : 'percent',
                            })
                          }
                          title="Ganti satuan (% / Rp)"
                          className="h-[44px] px-2 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-[11px] font-semibold text-[#52525B] shrink-0 cursor-pointer"
                        >
                          {row.unit === 'percent' ? '%' : 'Rp'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeWajib(row.id)}
                        disabled={fee.standardWajib.length <= 1}
                        className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addWajib}
                  className="w-full h-[38px] rounded-[10px] border border-dashed border-[#D4D4D8] hover:border-[#71717A] text-[#52525B] hover:text-[#27272A] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Opsi</span>
                </button>
              </div>
            </div>

            {/* Right Card: Tambahan (Opsional) */}
            <div>
              <div className="text-[13px] font-medium text-[#27272A] mb-2">
                Tambahan (Opsional)
              </div>
              <div className="rounded-[14px] border border-[#E4E4E7] bg-white p-3.5 space-y-3">
                <div className="grid grid-cols-[1.1fr_1fr_1fr_40px] gap-2.5 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                  <span>TENOR</span>
                  <span>PLAFON</span>
                  <span>TAMBAHAN BIAYA</span>
                  <span />
                </div>

                {fee.standardTambahan.length === 0 ? (
                  <div className="py-4 text-center text-[12px] text-[#71717A]">
                    Tidak ada biaya tambahan opsional.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {fee.standardTambahan.map((row) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-[1.1fr_1fr_1fr_40px] gap-2.5 items-center"
                      >
                        <CustomSelect
                          value={row.operator}
                          onChange={(val) =>
                            updateTambahan(row.id, {
                              operator: val as StandardTambahanRow['operator'],
                            })
                          }
                          options={OPERATOR_OPTIONS.map((op) => ({
                            value: op,
                            label: op,
                          }))}
                        />

                        <NumberStepperInput
                          compact
                          prefix="Rp"
                          value={row.plafon}
                          step={10000}
                          onChange={(v) => updateTambahan(row.id, { plafon: v })}
                        />

                        <NumberStepperInput
                          compact
                          prefix={row.unit === 'rp' ? 'Rp' : undefined}
                          suffix={row.unit === 'percent' ? '%' : undefined}
                          value={row.tambahanBiaya}
                          step={row.unit === 'rp' ? 10000 : 0.1}
                          onChange={(v) =>
                            updateTambahan(row.id, { tambahanBiaya: v })
                          }
                        />

                        <button
                          type="button"
                          onClick={() => removeTambahan(row.id)}
                          className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center cursor-pointer"
                          title="Hapus baris"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={addTambahan}
                  className="w-full h-[38px] rounded-[10px] border border-dashed border-[#D4D4D8] hover:border-[#71717A] text-[#52525B] hover:text-[#27272A] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Opsi</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Range -> Tiered (Full-width bordered table) */}
        {fee.mode === 'range' && fee.rangeSubType === 'tiered' && (
          <div className="rounded-[14px] border border-[#E4E4E7] bg-white p-3.5 space-y-3 overflow-x-auto">
            <div className="min-w-[820px] space-y-2.5">
              <div className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_40px] gap-2.5 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                <span>TENOR</span>
                <span>MIN. PLAFON</span>
                <span>MAX. PLAFON</span>
                <span>BIAYA</span>
                <span>TAMBAHAN (OPSIONAL)</span>
                <span />
              </div>

              {fee.tieredRows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_40px] gap-2.5 items-center"
                >
                  <ChipMultiSelect
                    compact
                    selected={row.tenors}
                    options={tenorOptionsForFee}
                    onChange={(next) =>
                      updateTiered(row.id, {
                        tenors: [...next].sort((a, b) => a - b),
                      })
                    }
                  />
                  <NumberStepperInput
                    compact
                    prefix="Rp"
                    value={row.minPlafon}
                    step={10000}
                    onChange={(v) => updateTiered(row.id, { minPlafon: v })}
                  />
                  <NumberStepperInput
                    compact
                    prefix="Rp"
                    value={row.maxPlafon}
                    step={10000}
                    onChange={(v) => updateTiered(row.id, { maxPlafon: v })}
                  />
                  <NumberStepperInput
                    compact
                    prefix="Rp"
                    value={row.biaya}
                    step={10000}
                    onChange={(v) => updateTiered(row.id, { biaya: v })}
                  />
                  <NumberStepperInput
                    compact
                    suffix="%"
                    value={row.tambahanOpsional}
                    step={0.1}
                    onChange={(v) => updateTiered(row.id, { tambahanOpsional: v })}
                  />
                  <button
                    type="button"
                    onClick={() => removeTiered(row.id)}
                    disabled={fee.tieredRows.length <= 1}
                    className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Hapus baris"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addTiered}
                className="w-full h-[38px] rounded-[10px] border border-dashed border-[#D4D4D8] hover:border-[#71717A] text-[#52525B] hover:text-[#27272A] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Opsi</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const updateAsuransi = (patch: Partial<MasterProduct['asuransi']>) => {
    onChange({
      ...product,
      asuransi: { ...product.asuransi, ...patch },
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-[16px] font-semibold text-[#27272A]">Biaya</h2>

      {/* Manajemen Biaya Multi-Chip Selector */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
        <label className="text-[13px] font-medium text-[#27272A] pt-3">
          Manajemen Biaya <span className="text-[#AD152E]">*</span>
        </label>
        <div>
          <ChipMultiSelect
            selected={product.selectedBiaya}
            options={AVAILABLE_BIAYA_OPTIONS}
            hasError={!!errors.selectedBiaya}
            onChange={handleSelectedBiayaChange}
            placeholder="Pilih komponen biaya..."
          />
          {errors.selectedBiaya && (
            <p className="mt-1 text-[12px] text-[#AD152E]">
              {errors.selectedBiaya}
            </p>
          )}
        </div>
      </div>

      {/* Dynamic Fee Sections */}
      <div className="space-y-6 pt-1">
        {product.selectedBiaya.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-5 text-center text-[13px] text-[#71717A]">
            Pilih minimal satu komponen pada{' '}
            <strong className="text-[#27272A]">Manajemen Biaya</strong> di atas untuk
            mengatur tarif biaya produk.
          </div>
        ) : (
          product.selectedBiaya.map((feeName) => renderFeeSection(feeName))
        )}
      </div>

      {/* Asuransi Section */}
      <div className="pt-4 border-t border-[#F4F4F5] space-y-5">
        <div>
          <DarkCheckbox
            checked={product.asuransi.enabled}
            onChange={(v) => updateAsuransi({ enabled: v })}
            label="Menggunakan Asuransi"
          />
        </div>

        {product.asuransi.enabled && (
          <div className="space-y-5">
            {/* Asuransi Kesehatan */}
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
              <DarkCheckbox
                checked={product.asuransi.kesehatan.enabled}
                onChange={(v) =>
                  updateAsuransi({
                    kesehatan: { ...product.asuransi.kesehatan, enabled: v },
                  })
                }
                label="Asuransi Kesehatan"
              />
              {product.asuransi.kesehatan.enabled && (
                <div className="space-y-2.5 max-w-[460px]">
                  <div className="flex items-center gap-6">
                    <DarkRadio
                      checked={product.asuransi.kesehatan.unit === 'rp'}
                      onChange={() =>
                        updateAsuransi({
                          kesehatan: { ...product.asuransi.kesehatan, unit: 'rp' },
                        })
                      }
                      label="Rp"
                    />
                    <DarkRadio
                      checked={product.asuransi.kesehatan.unit === 'percent'}
                      onChange={() =>
                        updateAsuransi({
                          kesehatan: {
                            ...product.asuransi.kesehatan,
                            unit: 'percent',
                          },
                        })
                      }
                      label="%"
                    />
                  </div>
                  <NumberStepperInput
                    prefix={
                      product.asuransi.kesehatan.unit === 'rp' ? 'Rp' : undefined
                    }
                    suffix={
                      product.asuransi.kesehatan.unit === 'percent' ? '%' : undefined
                    }
                    value={product.asuransi.kesehatan.value}
                    step={product.asuransi.kesehatan.unit === 'rp' ? 10000 : 0.1}
                    max={
                      product.asuransi.kesehatan.unit === 'percent' ? 100 : undefined
                    }
                    onChange={(v) =>
                      updateAsuransi({
                        kesehatan: { ...product.asuransi.kesehatan, value: v },
                      })
                    }
                  />
                </div>
              )}
            </div>

            {/* Asuransi Kendaraan */}
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
              <DarkCheckbox
                checked={product.asuransi.kendaraan.enabled}
                onChange={(v) =>
                  updateAsuransi({
                    kendaraan: { ...product.asuransi.kendaraan, enabled: v },
                  })
                }
                label="Asuransi Kendaraan"
              />
              {product.asuransi.kendaraan.enabled && (
                <div className="space-y-2.5 max-w-[460px]">
                  <div className="flex items-center gap-6">
                    <DarkRadio
                      checked={product.asuransi.kendaraan.unit === 'rp'}
                      onChange={() =>
                        updateAsuransi({
                          kendaraan: { ...product.asuransi.kendaraan, unit: 'rp' },
                        })
                      }
                      label="Rp"
                    />
                    <DarkRadio
                      checked={product.asuransi.kendaraan.unit === 'percent'}
                      onChange={() =>
                        updateAsuransi({
                          kendaraan: {
                            ...product.asuransi.kendaraan,
                            unit: 'percent',
                          },
                        })
                      }
                      label="%"
                    />
                  </div>
                  <NumberStepperInput
                    prefix={
                      product.asuransi.kendaraan.unit === 'rp' ? 'Rp' : undefined
                    }
                    suffix={
                      product.asuransi.kendaraan.unit === 'percent' ? '%' : undefined
                    }
                    value={product.asuransi.kendaraan.value}
                    step={product.asuransi.kendaraan.unit === 'rp' ? 10000 : 0.1}
                    max={
                      product.asuransi.kendaraan.unit === 'percent' ? 100 : undefined
                    }
                    onChange={(v) =>
                      updateAsuransi({
                        kendaraan: { ...product.asuransi.kendaraan, value: v },
                      })
                    }
                  />
                </div>
              )}
            </div>

            {/* Asuransi Jiwa */}
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-center">
              <DarkCheckbox
                checked={product.asuransi.jiwa.enabled}
                onChange={(v) => updateAsuransi({ jiwa: { enabled: v } })}
                label="Asuransi Jiwa"
              />
              <span className="text-[13px] italic text-[#71717A]">
                sesuai master asuransi_jiwa
              </span>
            </div>

            {/* Asuransi Kebakaran */}
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
              <DarkCheckbox
                checked={product.asuransi.kebakaran.enabled}
                onChange={(v) =>
                  updateAsuransi({
                    kebakaran: { ...product.asuransi.kebakaran, enabled: v },
                  })
                }
                label="Asuransi Kebakaran"
              />
              {product.asuransi.kebakaran.enabled && (
                <div className="space-y-2.5 max-w-[460px]">
                  <div className="flex items-center gap-6">
                    <DarkRadio
                      checked={product.asuransi.kebakaran.unit === 'rp'}
                      onChange={() =>
                        updateAsuransi({
                          kebakaran: { ...product.asuransi.kebakaran, unit: 'rp' },
                        })
                      }
                      label="Rp"
                    />
                    <DarkRadio
                      checked={product.asuransi.kebakaran.unit === 'percent'}
                      onChange={() =>
                        updateAsuransi({
                          kebakaran: {
                            ...product.asuransi.kebakaran,
                            unit: 'percent',
                          },
                        })
                      }
                      label="%"
                    />
                  </div>
                  <NumberStepperInput
                    prefix={
                      product.asuransi.kebakaran.unit === 'rp' ? 'Rp' : undefined
                    }
                    suffix={
                      product.asuransi.kebakaran.unit === 'percent' ? '%' : undefined
                    }
                    value={product.asuransi.kebakaran.value}
                    step={product.asuransi.kebakaran.unit === 'rp' ? 10000 : 0.1}
                    max={
                      product.asuransi.kebakaran.unit === 'percent' ? 100 : undefined
                    }
                    onChange={(v) =>
                      updateAsuransi({
                        kebakaran: { ...product.asuransi.kebakaran, value: v },
                      })
                    }
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
