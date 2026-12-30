import React from 'react';
import { Trash2, PlusCircle, Check } from 'lucide-react';
import { JaminanItem, MasterDocRequirement, MasterProduct } from '../../types/product';
import {
  createDefaultJaminan,
  PEMILIK_JAMINAN_OPTIONS,
  UNIT_JAMINAN_OPTIONS,
} from '../../data/mockProducts';
import {
  ChipMultiSelect,
  CustomSelect,
  DarkCheckbox,
  DarkRadio,
  RichTextBox,
} from '../FormPrimitives';

interface InformasiProdukTabProps {
  product: MasterProduct;
  onChange: (updated: MasterProduct) => void;
  errors?: Record<string, string>;
}

const MASTER_DATA_PRESETS: Record<string, Omit<MasterDocRequirement, 'id'>[]> = {
  master_data: [
    { label: 'Foto wajah ternak', checked: true, mandatory: true },
    { label: 'Foto dari kanan', checked: true, mandatory: true },
    { label: 'Foto dari kiri', checked: true, mandatory: true },
    { label: 'Foto dari atas', checked: true, mandatory: true },
    { label: 'Foto dari bawah', checked: true, mandatory: false },
  ],
  master_dokumen_kendaraan: [
    { label: 'Foto BPKB Asli', checked: true, mandatory: true },
    { label: 'Foto STNK Aktif', checked: true, mandatory: true },
    { label: 'Foto Nomor Rangka & Mesin', checked: true, mandatory: true },
    { label: 'Foto Kendaraan Tampak Depan', checked: true, mandatory: true },
    { label: 'Foto Kwitansi Jual Beli', checked: false, mandatory: false },
  ],
  master_dokumen_properti: [
    { label: 'Foto Sertifikat SHM / SHGB', checked: true, mandatory: true },
    { label: 'Foto PBB Tahun Terakhir', checked: true, mandatory: true },
    { label: 'Foto IMB / PBG', checked: true, mandatory: false },
    { label: 'Foto Tampak Depan Bangunan', checked: true, mandatory: true },
    { label: 'Foto Akses Jalan', checked: true, mandatory: false },
  ],
};

export const InformasiProdukTab: React.FC<InformasiProdukTabProps> = ({
  product,
  onChange,
  errors = {},
}) => {
  const updateField = <K extends keyof MasterProduct>(key: K, value: MasterProduct[K]) => {
    onChange({ ...product, [key]: value });
  };

  const updateJaminan = (id: string, patch: Partial<JaminanItem>) => {
    updateField(
      'jaminanList',
      product.jaminanList.map((j) => (j.id === id ? { ...j, ...patch } : j))
    );
  };

  const removeJaminan = (id: string) => {
    updateField(
      'jaminanList',
      product.jaminanList.filter((j) => j.id !== id)
    );
  };

  const addJaminan = () => {
    const usedUnits = new Set(product.jaminanList.map((j) => j.unitJaminan));
    const nextUnit =
      UNIT_JAMINAN_OPTIONS.find((u) => !usedUnits.has(u)) ?? 'Rumah';
    const nextItem = createDefaultJaminan(nextUnit, 'free_text');
    nextItem.maksDokumen = 6;
    nextItem.maksDokumenMandatory = 4;
    updateField('jaminanList', [...product.jaminanList, nextItem]);
  };

  const handleMasterDataSourceChange = (jaminanId: string, source: string) => {
    const preset = MASTER_DATA_PRESETS[source] ?? MASTER_DATA_PRESETS.master_data;
    updateJaminan(jaminanId, {
      masterDataSource: source,
      masterDocs: preset.map((doc, idx) => ({
        ...doc,
        id: `${source}-${idx}-${Date.now()}`,
      })),
    });
  };

  const toggleAllMasterDocs = (jaminanId: string) => {
    const target = product.jaminanList.find((j) => j.id === jaminanId);
    if (!target) return;
    const allChecked = target.masterDocs.every((d) => d.checked);
    updateJaminan(jaminanId, {
      masterDocs: target.masterDocs.map((d) => ({ ...d, checked: !allChecked })),
    });
  };

  const toggleMasterDoc = (
    jaminanId: string,
    docId: string,
    field: 'checked' | 'mandatory'
  ) => {
    const target = product.jaminanList.find((j) => j.id === jaminanId);
    if (!target) return;
    updateJaminan(jaminanId, {
      masterDocs: target.masterDocs.map((d) =>
        d.id === docId ? { ...d, [field]: !d[field] } : d
      ),
    });
  };

  return (
    <div className="space-y-5">
      <h2 className="text-[16px] font-semibold text-[#27272A]">
        Informasi Produk Pinjaman
      </h2>

      {/* Menggunakan Skoring */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-center">
        <DarkCheckbox
          checked={product.menggunakanSkoring}
          onChange={(v) => updateField('menggunakanSkoring', v)}
          label="Menggunakan Skoring"
        />
        <span className="text-[13px] italic text-[#71717A]">
          Jika tidak dicentang, produk tidak tampil di daftar skoring.
        </span>
      </div>

      {/* Nama Produk */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
        <label className="text-[13px] font-medium text-[#27272A] pt-3">
          Nama Produk <span className="text-[#AD152E]">*</span>
        </label>
        <div>
          <input
            type="text"
            value={product.namaProduk}
            onChange={(e) => updateField('namaProduk', e.target.value)}
            placeholder="Contoh: KSP (Kredit Sertifikat Pribadi)"
            className={`w-full h-[48px] px-3.5 rounded-[12px] border bg-white text-[13px] text-[#27272A] placeholder:text-[#A1A1AA] focus:outline-none transition-colors ${
              errors.namaProduk
                ? 'border-[#AD152E]'
                : 'border-[#E4E4E7] focus:border-[#27272A]'
            }`}
          />
          {errors.namaProduk && (
            <p className="mt-1 text-[12px] text-[#AD152E]">{errors.namaProduk}</p>
          )}
        </div>
      </div>

      {/* Deskripsi Produk */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
        <label className="text-[13px] font-medium text-[#27272A] pt-2">
          Deskripsi Produk <span className="text-[#AD152E]">*</span>
        </label>
        <div>
          <RichTextBox
            value={product.deskripsiProduk}
            onChange={(v) => updateField('deskripsiProduk', v)}
            placeholder="Tuliskan targetting, positioning, dan ringkasan produk..."
            hasError={!!errors.deskripsiProduk}
          />
          {errors.deskripsiProduk && (
            <p className="mt-1 text-[12px] text-[#AD152E]">
              {errors.deskripsiProduk}
            </p>
          )}
        </div>
      </div>

      {/* Ketentuan */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
        <label className="text-[13px] font-medium text-[#27272A] pt-2">
          Ketentuan <span className="text-[#AD152E]">*</span>
        </label>
        <div>
          <RichTextBox
            value={product.ketentuan}
            onChange={(v) => updateField('ketentuan', v)}
            placeholder="Tuliskan syarat dan ketentuan produk pinjaman..."
            hasError={!!errors.ketentuan}
          />
          {errors.ketentuan && (
            <p className="mt-1 text-[12px] text-[#AD152E]">{errors.ketentuan}</p>
          )}
        </div>
      </div>

      {/* Terdapat Jaminan */}
      <div className="pt-2">
        <DarkCheckbox
          checked={product.terdapatJaminan}
          onChange={(v) => {
            if (v && product.jaminanList.length === 0) {
              const first = createDefaultJaminan('Motor', 'free_text');
              first.maksDokumen = 6;
              first.maksDokumenMandatory = 4;
              onChange({
                ...product,
                terdapatJaminan: true,
                jaminanList: [first],
              });
            } else {
              updateField('terdapatJaminan', v);
            }
          }}
          label="Terdapat Jaminan"
        />
      </div>

      {/* Jaminan List */}
      {product.terdapatJaminan && (
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-3 items-start">
          <label className="text-[13px] font-medium text-[#27272A] pt-3">
            Jaminan
          </label>
          <div className="space-y-6">
            {product.jaminanList.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-4 text-[13px] text-[#71717A]">
                Belum ada jaminan yang ditambahkan. Klik tombol{' '}
                <strong className="text-[#27272A]">Tambah Jaminan</strong> di bawah.
              </div>
            ) : (
              product.jaminanList.map((item, idx) => {
                const allDocsChecked =
                  item.masterDocs.length > 0 &&
                  item.masterDocs.every((d) => d.checked);
                const maxMandatoryLimit = Math.max(1, item.maksDokumen);

                return (
                  <div
                    key={item.id}
                    className={idx > 0 ? 'pt-6 border-t border-[#E4E4E7]' : ''}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-4">
                        {/* Row 1: Unit Jaminan + Pemilik Jaminan */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                          <CustomSelect
                            label="Unit Jaminan"
                            value={item.unitJaminan}
                            onChange={(val) =>
                              updateJaminan(item.id, { unitJaminan: val })
                            }
                            options={UNIT_JAMINAN_OPTIONS.map((unit) => ({
                              value: unit,
                              label: unit,
                            }))}
                          />

                          <ChipMultiSelect
                            label="Pemilik Jaminan"
                            selected={item.pemilikJaminan}
                            options={PEMILIK_JAMINAN_OPTIONS}
                            onChange={(next) =>
                              updateJaminan(item.id, { pemilikJaminan: next })
                            }
                            placeholder="Pilih pemilik jaminan..."
                          />
                        </div>

                        {/* Row 2: Dokumen Type */}
                        <div className="space-y-2.5">
                          <div className="text-[13px] font-medium text-[#27272A]">
                            Dokumen
                          </div>
                          <div className="flex items-center gap-6">
                            <DarkRadio
                              checked={item.dokumenType === 'free_text'}
                              onChange={() =>
                                updateJaminan(item.id, { dokumenType: 'free_text' })
                              }
                              label="Free Text"
                            />
                            <DarkRadio
                              checked={item.dokumenType === 'master_data'}
                              onChange={() =>
                                updateJaminan(item.id, { dokumenType: 'master_data' })
                              }
                              label="Master Data"
                            />
                          </div>

                          {item.dokumenType === 'free_text' ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 pt-1">
                              <CustomSelect
                                label="Maks. Dokumen"
                                value={item.maksDokumen}
                                onChange={(val) => {
                                  const nextMax = Number(val);
                                  updateJaminan(item.id, {
                                    maksDokumen: nextMax,
                                    maksDokumenMandatory: Math.min(
                                      item.maksDokumenMandatory,
                                      nextMax
                                    ),
                                  });
                                }}
                                options={[1, 2, 3, 4, 5, 6, 8, 10].map((n) => ({
                                  value: n,
                                  label: String(n),
                                }))}
                              />

                              <CustomSelect
                                label="Maks. Dokumen Mandatory"
                                value={Math.min(
                                  item.maksDokumenMandatory,
                                  maxMandatoryLimit
                                )}
                                onChange={(val) =>
                                  updateJaminan(item.id, {
                                    maksDokumenMandatory: Number(val),
                                  })
                                }
                                options={Array.from(
                                  { length: maxMandatoryLimit + 1 },
                                  (_, i) => ({ value: i, label: String(i) })
                                )}
                              />
                            </div>
                          ) : (
                            <div className="space-y-3 pt-1 max-w-[460px]">
                              <CustomSelect
                                value={item.masterDataSource}
                                onChange={(val) =>
                                  handleMasterDataSourceChange(item.id, val)
                                }
                                options={[
                                  { value: 'master_data', label: 'master_data' },
                                  {
                                    value: 'master_dokumen_kendaraan',
                                    label: 'master_dokumen_kendaraan',
                                  },
                                  {
                                    value: 'master_dokumen_properti',
                                    label: 'master_dokumen_properti',
                                  },
                                ]}
                              />

                              {/* Master Data Document Checklist Table */}
                              <div className="rounded-[12px] border border-[#E4E4E7] bg-white p-3">
                                <div className="grid grid-cols-[1fr_90px] bg-[#F4F4F5] rounded-[8px] px-3 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                                  <button
                                    type="button"
                                    onClick={() => toggleAllMasterDocs(item.id)}
                                    className="flex items-center gap-2.5 text-left cursor-pointer"
                                    title="Pilih / batalkan semua dokumen"
                                  >
                                    <span
                                      className={`w-4 h-4 rounded-[4px] border inline-flex items-center justify-center transition-colors ${
                                        allDocsChecked
                                          ? 'bg-[#27272A] border-[#27272A] text-white'
                                          : 'bg-white border-[#D4D4D8] text-transparent'
                                      }`}
                                    >
                                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    </span>
                                    <span>KETERANGAN</span>
                                  </button>
                                  <span className="text-center">MANDATORY</span>
                                </div>

                                <div className="divide-y divide-[#F4F4F5] mt-1">
                                  {item.masterDocs.map((doc) => (
                                    <div
                                      key={doc.id}
                                      className="grid grid-cols-[1fr_90px] items-center px-3 py-2.5 text-[13px] text-[#27272A]"
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          toggleMasterDoc(item.id, doc.id, 'checked')
                                        }
                                        className="flex items-center gap-2.5 text-left cursor-pointer"
                                      >
                                        <span
                                          className={`w-4 h-4 rounded-[4px] border inline-flex items-center justify-center transition-colors ${
                                            doc.checked
                                              ? 'bg-[#27272A] border-[#27272A] text-white'
                                              : 'bg-white border-[#D4D4D8] text-transparent'
                                          }`}
                                        >
                                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                                        </span>
                                        <span>{doc.label}</span>
                                      </button>

                                      <div className="flex justify-center">
                                        <button
                                          type="button"
                                          role="switch"
                                          aria-checked={doc.mandatory}
                                          onClick={() =>
                                            toggleMasterDoc(
                                              item.id,
                                              doc.id,
                                              'mandatory'
                                            )
                                          }
                                          className={`w-[38px] h-[22px] rounded-full p-0.5 transition-colors cursor-pointer ${
                                            doc.mandatory
                                              ? 'bg-[#17C964]'
                                              : 'bg-[#D4D4D8]'
                                          }`}
                                        >
                                          <span
                                            className={`block w-[18px] h-[18px] rounded-full bg-white shadow-xs transition-transform ${
                                              doc.mandatory
                                                ? 'translate-x-4'
                                                : 'translate-x-0'
                                            }`}
                                          />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Delete Jaminan Button */}
                      <button
                        type="button"
                        onClick={() => removeJaminan(item.id)}
                        title="Hapus jaminan"
                        className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            {errors.jaminanList && (
              <p className="text-[12px] text-[#AD152E]">{errors.jaminanList}</p>
            )}

            {/* Tambah Jaminan dark button */}
            <div>
              <button
                type="button"
                onClick={addJaminan}
                className="h-[40px] px-4 rounded-[10px] bg-[#27272A] hover:bg-[#18181B] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Jaminan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
