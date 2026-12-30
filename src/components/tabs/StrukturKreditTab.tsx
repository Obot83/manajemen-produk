import React from 'react';
import { Info, PlusCircle, Trash2 } from 'lucide-react';
import { MasterProduct, PaketProdukItem, TenorBungaRule } from '../../types/product';
import { SISTEM_PEMBAYARAN_OPTIONS, TENOR_OPTIONS } from '../../data/mockProducts';
import {
  ChipMultiSelect,
  CustomSelect,
  DarkCheckbox,
  DarkRadio,
  NumberStepperInput,
} from '../FormPrimitives';

interface StrukturKreditTabProps {
  product: MasterProduct;
  onChange: (updated: MasterProduct) => void;
  errors?: Record<string, string>;
}

const WEEKLY_TENOR_OPTIONS = [10, 15, 20, 25, 30, 40, 50];

export const StrukturKreditTab: React.FC<StrukturKreditTabProps> = ({
  product,
  onChange,
  errors = {},
}) => {
  const updateField = <K extends keyof MasterProduct>(key: K, value: MasterProduct[K]) => {
    onChange({ ...product, [key]: value });
  };

  const paketList = product.paketList ?? [];

  const handleTogglePaket = (checked: boolean) => {
    if (checked && paketList.length === 0) {
      onChange({
        ...product,
        terdapatPaketProduk: true,
        tenorUnit: 'MINGGU',
        paketList: [
          {
            id: `pkt-${Date.now()}`,
            kodePaket: 'PKT-01',
            namaPaket: 'Paket UMI 1',
            plafon: 1888000,
            tenor: 30,
            bunga: 46.35,
            angsuran: 88000,
          },
        ],
      });
    } else {
      updateField('terdapatPaketProduk', checked);
    }
  };

  const updatePaket = (id: string, patch: Partial<PaketProdukItem>) => {
    updateField(
      'paketList',
      paketList.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const addPaket = () => {
    const nextIdx = String(paketList.length + 1).padStart(2, '0');
    const last = paketList[paketList.length - 1];
    updateField('paketList', [
      ...paketList,
      {
        id: `pkt-${Date.now()}`,
        kodePaket: `PKT-${nextIdx}`,
        namaPaket: `Paket ${paketList.length + 1}`,
        plafon: last ? last.plafon + 500000 : 2000000,
        tenor: last ? last.tenor : product.tenorUnit === 'MINGGU' ? 30 : 12,
        bunga: last ? last.bunga : 2.5,
        angsuran: last ? last.angsuran + 20000 : 100000,
      },
    ]);
  };

  const removePaket = (id: string) => {
    if (paketList.length <= 1) return;
    updateField(
      'paketList',
      paketList.filter((p) => p.id !== id)
    );
  };

  const updateRule = (id: string, patch: Partial<TenorBungaRule>) => {
    updateField(
      'tenorBungaRules',
      product.tenorBungaRules.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const addRule = () => {
    const nextRule: TenorBungaRule = {
      id: `tb-${Date.now()}`,
      minPlafon: product.minPlafon || 50000000,
      maxPlafon: product.maxPlafon || 500000000,
      tenors: product.tenors.length > 0 ? [...product.tenors] : [6, 12, 18, 24],
      minBunga: 2.5,
      maxBunga: 2.5,
    };
    updateField('tenorBungaRules', [...product.tenorBungaRules, nextRule]);
  };

  const removeRule = (id: string) => {
    if (product.tenorBungaRules.length <= 1) return;
    updateField(
      'tenorBungaRules',
      product.tenorBungaRules.filter((r) => r.id !== id)
    );
  };

  const activeTenorOptions =
    product.tenorUnit === 'MINGGU' ? WEEKLY_TENOR_OPTIONS : TENOR_OPTIONS;

  const ruleTenorOptions =
    product.tenors.length > 0 ? product.tenors : activeTenorOptions;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-[#27272A]">
          Informasi Struktur Kredit
        </h2>
        <p className="text-[12px] text-[#71717A] mt-0.5">
          Atur sistem pembayaran, batas plafon &amp; tenor, serta skema suku bunga atau daftar paket produk.
        </p>
      </div>

      {/* Terdapat Paket Produk */}
      <div className="space-y-2.5">
        <DarkCheckbox
          checked={product.terdapatPaketProduk}
          onChange={handleTogglePaket}
          label="Terdapat Paket Produk"
        />
        {product.terdapatPaketProduk && (
          <div className="flex items-start gap-2.5 rounded-[12px] bg-[#FAFAFA] border border-[#E4E4E7] px-3.5 py-2.5 text-[12px] text-[#52525B]">
            <Info className="w-4 h-4 text-[#AD152E] shrink-0 mt-0.5" />
            <span>
              <strong>Mode Paket Produk aktif</strong> (mis. Produk UMI) — plafon,
              tenor, bunga, dan angsuran ditentukan langsung per paket di bawah
              (menggantikan batas plafon bebas &amp; matriks Tenor &amp; Bunga reguler).
            </span>
          </div>
        )}
      </div>

      {/* Sistem Pembayaran */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-center">
        <label className="text-[13px] font-medium text-[#27272A]">
          Sistem Pembayaran <span className="text-[#AD152E]">*</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-3 max-w-[580px]">
          <CustomSelect
            size="lg"
            className="flex-1"
            value={product.sistemPembayaran}
            onChange={(val) => updateField('sistemPembayaran', val)}
            options={SISTEM_PEMBAYARAN_OPTIONS.map((opt) => ({
              value: opt,
              label: opt,
            }))}
          />

          {product.terdapatPaketProduk && (
            <CustomSelect
              size="lg"
              className="sm:w-[170px] shrink-0"
              value={product.tenorUnit}
              onChange={(val) =>
                updateField('tenorUnit', val as 'BULAN' | 'MINGGU')
              }
              options={[
                { value: 'MINGGU', label: 'Satuan: Minggu' },
                { value: 'BULAN', label: 'Satuan: Bulan' },
              ]}
            />
          )}
        </div>
      </div>

      {/* MODE A: PAKET PRODUK (UMI / Paket Tetap) */}
      {product.terdapatPaketProduk ? (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-[#27272A]">
                Daftar Paket Produk <span className="text-[#AD152E]">*</span>
              </h3>
              <p className="text-[12px] text-[#71717A]">
                Setiap baris merepresentasikan satu paket pinjaman siap pilih (mengacu pada master paket).
              </p>
            </div>
          </div>

          <div className="rounded-[14px] border border-[#E4E4E7] bg-white p-3.5 space-y-3 overflow-x-auto">
            <div className="min-w-[820px] space-y-2.5">
              <div className="grid grid-cols-[110px_1.2fr_1.1fr_90px_100px_1.1fr_40px] gap-2.5 bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                <span>KODE PAKET</span>
                <span>NAMA PAKET</span>
                <span>PLAFON</span>
                <span>TENOR ({product.tenorUnit === 'MINGGU' ? 'MGG' : 'BLN'})</span>
                <span>BUNGA</span>
                <span>ANGSURAN</span>
                <span />
              </div>

              {paketList.map((pkt) => (
                <div
                  key={pkt.id}
                  className="grid grid-cols-[110px_1.2fr_1.1fr_90px_100px_1.1fr_40px] gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={pkt.kodePaket}
                    onChange={(e) =>
                      updatePaket(pkt.id, { kodePaket: e.target.value })
                    }
                    placeholder="PKT-01"
                    className="h-[44px] px-3 rounded-[12px] border border-[#E4E4E7] bg-white text-[13px] text-[#27272A] focus:outline-none focus:border-[#27272A]"
                  />
                  <input
                    type="text"
                    value={pkt.namaPaket}
                    onChange={(e) =>
                      updatePaket(pkt.id, { namaPaket: e.target.value })
                    }
                    placeholder="Nama Paket"
                    className="h-[44px] px-3 rounded-[12px] border border-[#E4E4E7] bg-white text-[13px] text-[#27272A] focus:outline-none focus:border-[#27272A]"
                  />
                  <NumberStepperInput
                    compact
                    prefix="Rp"
                    value={pkt.plafon}
                    step={100000}
                    onChange={(v) => updatePaket(pkt.id, { plafon: v })}
                  />
                  <NumberStepperInput
                    compact
                    value={pkt.tenor}
                    step={1}
                    min={1}
                    onChange={(v) => updatePaket(pkt.id, { tenor: v })}
                  />
                  <NumberStepperInput
                    compact
                    suffix="%"
                    value={pkt.bunga}
                    step={0.1}
                    max={100}
                    onChange={(v) => updatePaket(pkt.id, { bunga: v })}
                  />
                  <NumberStepperInput
                    compact
                    prefix="Rp"
                    value={pkt.angsuran}
                    step={5000}
                    onChange={(v) => updatePaket(pkt.id, { angsuran: v })}
                  />
                  <button
                    type="button"
                    onClick={() => removePaket(pkt.id)}
                    disabled={paketList.length <= 1}
                    title="Hapus paket"
                    className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addPaket}
                className="w-full h-[38px] rounded-[10px] border border-dashed border-[#D4D4D8] hover:border-[#71717A] text-[#52525B] hover:text-[#27272A] text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Paket</span>
              </button>
            </div>
          </div>

          {errors.paketList && (
            <p className="text-[12px] text-[#AD152E]">{errors.paketList}</p>
          )}
        </div>
      ) : (
        /* MODE B: REGULER / SERTIFIKAT (Batas Global + Matriks Tenor & Bunga) */
        <>
          {/* Plafon Global */}
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
            <div className="pt-2">
              <label className="text-[13px] font-medium text-[#27272A] block">
                Plafon Global Produk <span className="text-[#AD152E]">*</span>
              </label>
              <span className="text-[11px] text-[#71717A]">
                Batas keseluruhan pengajuan produk
              </span>
            </div>
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <NumberStepperInput
                  label="Min Plafon"
                  prefix="Rp"
                  value={product.minPlafon}
                  step={1000000}
                  hasError={!!errors.plafon}
                  onChange={(v) => updateField('minPlafon', v)}
                />
                <NumberStepperInput
                  label="Max Plafon"
                  prefix="Rp"
                  value={product.maxPlafon}
                  step={5000000}
                  hasError={!!errors.plafon}
                  onChange={(v) => updateField('maxPlafon', v)}
                />
              </div>
              {errors.plafon && (
                <p className="mt-1 text-[12px] text-[#AD152E]">{errors.plafon}</p>
              )}
            </div>
          </div>

          {/* Tenor Tersedia */}
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
            <div className="pt-2">
              <label className="text-[13px] font-medium text-[#27272A] block">
                Tenor Tersedia <span className="text-[#AD152E]">*</span>
              </label>
              <span className="text-[11px] text-[#71717A]">
                Daftar seluruh pilihan tenor produk
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2.5 max-w-[560px]">
                <div className="flex-1">
                  <ChipMultiSelect
                    selected={product.tenors}
                    options={activeTenorOptions}
                    hasError={!!errors.tenors}
                    onChange={(next) =>
                      updateField(
                        'tenors',
                        [...next].sort((a, b) => a - b)
                      )
                    }
                    placeholder={`Pilih tenor (${product.tenorUnit.toLowerCase()})...`}
                  />
                </div>
                <CustomSelect
                  size="lg"
                  className="sm:w-[130px] shrink-0"
                  value={product.tenorUnit}
                  onChange={(val) => {
                    const nextUnit = val as 'BULAN' | 'MINGGU';
                    onChange({
                      ...product,
                      tenorUnit: nextUnit,
                      tenors: nextUnit === 'MINGGU' ? [30] : [6, 12, 18, 24],
                    });
                  }}
                  options={[
                    { value: 'BULAN', label: 'Bulan' },
                    { value: 'MINGGU', label: 'Minggu' },
                  ]}
                />
              </div>
              {errors.tenors && (
                <p className="text-[12px] text-[#AD152E]">{errors.tenors}</p>
              )}
            </div>
          </div>

          {/* Aturan Tenor & Bunga (Tiering Suku Bunga) */}
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start pt-4 border-t border-[#F4F4F5]">
            <div className="pt-1">
              <label className="text-[13px] font-semibold text-[#27272A] block">
                Aturan Tenor &amp; Bunga
              </label>
              <span className="text-[11px] text-[#71717A] leading-relaxed block mt-0.5">
                Matriks suku bunga berdasarkan tier plafon &amp; tenor (harus berada di dalam batas global di atas).
              </span>
            </div>

            <div className="space-y-4">
              {/* Bunga Radio Mode */}
              <div className="space-y-2">
                <div className="text-[13px] font-medium text-[#27272A]">
                  Skema Bunga
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <DarkRadio
                    checked={product.bungaType === 'fixed'}
                    onChange={() => updateField('bungaType', 'fixed')}
                    label="Fixed (Bunga Tetap)"
                  />
                  <DarkRadio
                    checked={product.bungaType === 'range'}
                    onChange={() => updateField('bungaType', 'range')}
                    label="Range (Min – Max Bunga)"
                  />
                </div>
              </div>

              {/* Dynamic Tenor & Bunga Tier Cards */}
              <div className="space-y-4">
                {product.tenorBungaRules.map((rule, idx) => (
                  <div
                    key={rule.id}
                    className="rounded-[14px] border border-[#E4E4E7] bg-[#FAFAFA]/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#52525B]">
                        Tier Suku Bunga #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeRule(rule.id)}
                        disabled={product.tenorBungaRules.length <= 1}
                        title="Hapus tier bunga"
                        className="w-8 h-8 rounded-[8px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Row 1: Min Plafon & Max Plafon */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <NumberStepperInput
                        label="Min Plafon Tier"
                        prefix="Rp"
                        value={rule.minPlafon}
                        step={1000000}
                        onChange={(v) => updateRule(rule.id, { minPlafon: v })}
                      />
                      <NumberStepperInput
                        label="Max Plafon Tier"
                        prefix="Rp"
                        value={rule.maxPlafon}
                        step={5000000}
                        onChange={(v) => updateRule(rule.id, { maxPlafon: v })}
                      />
                    </div>

                    {/* Row 2: Tenor + Min Bunga (+ Max Bunga if Range) */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                      <div className="flex-1 min-w-[200px]">
                        <ChipMultiSelect
                          label="Berlaku untuk Tenor"
                          selected={rule.tenors}
                          options={ruleTenorOptions}
                          onChange={(next) =>
                            updateRule(rule.id, {
                              tenors: [...next].sort((a, b) => a - b),
                            })
                          }
                        />
                      </div>

                      <div className="w-full lg:w-[200px]">
                        <NumberStepperInput
                          label={product.bungaType === 'fixed' ? 'Bunga' : 'Min. Bunga'}
                          suffix="%"
                          value={rule.minBunga}
                          step={0.1}
                          max={100}
                          onChange={(v) => updateRule(rule.id, { minBunga: v })}
                        />
                      </div>

                      {product.bungaType === 'range' && (
                        <div className="w-full lg:w-[200px]">
                          <NumberStepperInput
                            label="Max. Bunga"
                            suffix="%"
                            value={rule.maxBunga}
                            step={0.1}
                            max={100}
                            onChange={(v) => updateRule(rule.id, { maxBunga: v })}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {errors.tenorBungaRules && (
                <p className="text-[12px] text-[#AD152E]">
                  {errors.tenorBungaRules}
                </p>
              )}

              {/* Tambah Opsi Pill */}
              <div>
                <button
                  type="button"
                  onClick={addRule}
                  className="h-[38px] px-4 rounded-[10px] bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#27272A] text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-[#52525B]" />
                  <span>Tambah Opsi Tier</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
