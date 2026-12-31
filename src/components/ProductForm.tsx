import React, { useState } from 'react';
import { MasterProduct } from '../types/product';
import { InformasiProdukTab } from './tabs/InformasiProdukTab';
import { StrukturKreditTab } from './tabs/StrukturKreditTab';
import { BiayaTab } from './tabs/BiayaTab';

type TabKey = 'info' | 'struktur' | 'biaya';

interface ProductFormProps {
  mode: 'create' | 'edit';
  initialProduct: MasterProduct;
  onCancel: () => void;
  onSubmitRequest: (product: MasterProduct) => void;
  onValidationError: (msg: string) => void;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'info', label: 'Informasi Produk Pinjaman' },
  { key: 'struktur', label: 'Informasi Struktur Kredit' },
  { key: 'biaya', label: 'Biaya' },
];

export const ProductForm: React.FC<ProductFormProps> = ({
  mode,
  initialProduct,
  onCancel,
  onSubmitRequest,
  onValidationError,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('info');
  const [draft, setDraft] = useState<MasterProduct>(initialProduct);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pageTitle =
    mode === 'create' ? 'Tambah Produk Pinjaman' : 'Edit Produk Pinjaman';

  const handleDraftChange = (updated: MasterProduct) => {
    setDraft(updated);
    // Clear resolved inline errors immediately as user fixes fields
    setErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const next = { ...prev };
      if (updated.namaProduk.trim()) delete next.namaProduk;
      if (updated.deskripsiProduk.trim()) delete next.deskripsiProduk;
      if (updated.ketentuan.trim()) delete next.ketentuan;
      if (!updated.terdapatJaminan || updated.jaminanList.length > 0) {
        delete next.jaminanList;
      }
      if (updated.minPlafon <= updated.maxPlafon && updated.maxPlafon > 0) {
        delete next.plafon;
      }
      if (updated.tenors.length > 0) delete next.tenors;
      if (updated.selectedBiaya.length > 0) delete next.selectedBiaya;
      delete next.tenorBungaRules;
      delete next.paketList;
      return next;
    });
  };

  const validateTab = (tab: TabKey): Record<string, string> => {
    const tabErrors: Record<string, string> = {};

    if (tab === 'info') {
      if (!draft.namaProduk.trim()) {
        tabErrors.namaProduk = 'Nama Produk wajib diisi.';
      }
      if (!draft.deskripsiProduk.trim()) {
        tabErrors.deskripsiProduk = 'Deskripsi Produk wajib diisi.';
      }
      if (!draft.ketentuan.trim()) {
        tabErrors.ketentuan = 'Ketentuan wajib diisi.';
      }
      if (draft.terdapatJaminan && draft.jaminanList.length === 0) {
        tabErrors.jaminanList =
          'Tambahkan minimal satu jaminan atau nonaktifkan opsi Terdapat Jaminan.';
      }
    }

    if (tab === 'struktur') {
      if (draft.terdapatPaketProduk) {
        const list = draft.paketList ?? [];
        if (list.length === 0) {
          tabErrors.paketList = 'Tambahkan minimal satu paket produk.';
        } else {
          const invalidPaket = list.find(
            (p) =>
              !p.kodePaket.trim() ||
              !p.namaPaket.trim() ||
              p.plafon <= 0 ||
              p.tenor <= 0 ||
              p.angsuran <= 0 ||
              (p.danaCair ?? 0) >= p.plafon
          );
          if (invalidPaket) {
            tabErrors.paketList =
              'Lengkapi Kode, Nama, Plafon (> Dana Cair), Tenor (> 0), dan Angsuran (> Rp0) pada setiap paket.';
          }
        }
      } else {
        if (draft.maxPlafon <= 0) {
          tabErrors.plafon = 'Max Plafon harus lebih besar dari Rp0.';
        } else if (draft.minPlafon > draft.maxPlafon) {
          tabErrors.plafon = 'Min Plafon tidak boleh melebihi Max Plafon.';
        }
        if (draft.tenors.length === 0) {
          tabErrors.tenors = 'Pilih minimal satu Tenor.';
        }
        const invalidRule = draft.tenorBungaRules.find(
          (r) =>
            r.minPlafon > r.maxPlafon ||
            r.minPlafon < draft.minPlafon ||
            r.maxPlafon > draft.maxPlafon ||
            (draft.bungaType === 'range' && r.minBunga > r.maxBunga)
        );
        if (invalidRule) {
          tabErrors.tenorBungaRules =
            'Pastikan Min/Max Plafon setiap tier berada dalam Plafon Global Produk dan Min. Bunga ≤ Max. Bunga.';
        }
      }
    }

    if (tab === 'biaya') {
      if (draft.selectedBiaya.length === 0) {
        tabErrors.selectedBiaya = 'Pilih minimal satu komponen Manajemen Biaya.';
      }
    }

    return tabErrors;
  };

  const handlePrimaryAction = () => {
    if (activeTab === 'info') {
      const infoErrors = validateTab('info');
      if (Object.keys(infoErrors).length > 0) {
        setErrors(infoErrors);
        onValidationError(Object.values(infoErrors)[0]);
        return;
      }
      setErrors({});
      setActiveTab('struktur');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (activeTab === 'struktur') {
      const strukturErrors = validateTab('struktur');
      if (Object.keys(strukturErrors).length > 0) {
        setErrors(strukturErrors);
        onValidationError(Object.values(strukturErrors)[0]);
        return;
      }
      setErrors({});
      setActiveTab('biaya');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Tab 3: Validate ALL tabs before confirming submit
    const infoErrors = validateTab('info');
    if (Object.keys(infoErrors).length > 0) {
      setErrors(infoErrors);
      setActiveTab('info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onValidationError(Object.values(infoErrors)[0]);
      return;
    }

    const strukturErrors = validateTab('struktur');
    if (Object.keys(strukturErrors).length > 0) {
      setErrors(strukturErrors);
      setActiveTab('struktur');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onValidationError(Object.values(strukturErrors)[0]);
      return;
    }

    const biayaErrors = validateTab('biaya');
    if (Object.keys(biayaErrors).length > 0) {
      setErrors(biayaErrors);
      onValidationError(Object.values(biayaErrors)[0]);
      return;
    }

    setErrors({});

    // If Paket Produk mode is active, derive summary plafon/tenor/bunga from packages
    let normalizedDraft: MasterProduct = {
      ...draft,
      namaProduk: draft.namaProduk.trim(),
      deskripsiProduk: draft.deskripsiProduk.trim(),
      ketentuan: draft.ketentuan.trim(),
      displayJaminan: undefined,
      displayTenor: undefined,
      displayBunga: undefined,
    };

    if (draft.terdapatPaketProduk && draft.paketList && draft.paketList.length > 0) {
      const plafons = draft.paketList.map((p) => p.plafon);
      const tenors = Array.from(new Set(draft.paketList.map((p) => p.tenor))).sort(
        (a, b) => a - b
      );
      const bungas = draft.paketList.map((p) => p.bunga);
      const minB = Math.min(...bungas);
      const maxB = Math.max(...bungas);
      normalizedDraft = {
        ...normalizedDraft,
        minPlafon: Math.min(...plafons),
        maxPlafon: Math.max(...plafons),
        tenors,
        bungaType: minB === maxB ? 'fixed' : 'range',
        tenorBungaRules: [
          {
            id: 'derived-paket',
            minPlafon: Math.min(...plafons),
            maxPlafon: Math.max(...plafons),
            tenors,
            minBunga: minB,
            maxBunga: maxB,
          },
        ],
      };
    }

    onSubmitRequest(normalizedDraft);
  };

  const handleSecondaryAction = () => {
    if (activeTab === 'info') {
      onCancel();
    } else if (activeTab === 'struktur') {
      setActiveTab('info');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveTab('struktur');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Main Form Body */}
      <div className="p-5 md:p-6 flex-1">
        {/* Header & Breadcrumb */}
        <div className="mb-5">
          <h1 className="text-[24px] font-bold text-[#27272A] leading-8">
            {pageTitle}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px]">
            <span className="text-[#71717A]">Produk</span>
            <span className="text-[#A1A1AA]">/</span>
            <button
              type="button"
              onClick={onCancel}
              className="text-[#71717A] hover:text-[#27272A] transition-colors cursor-pointer"
            >
              Master Produk
            </button>
            <span className="text-[#A1A1AA]">/</span>
            <span className="text-[#AD152E] font-medium">{pageTitle}</span>
          </div>
        </div>

        {/* Segmented Tab Bar */}
        <div className="bg-[#F4F4F5] p-1 rounded-[12px] grid grid-cols-1 sm:grid-cols-3 gap-1 mb-5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-2.5 px-4 rounded-[10px] text-[13px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#27272A] text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#27272A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* White Card Container */}
        <div className="bg-white rounded-[16px] border border-[#E4E4E7] p-5 md:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {activeTab === 'info' && (
            <InformasiProdukTab
              product={draft}
              onChange={handleDraftChange}
              errors={errors}
            />
          )}
          {activeTab === 'struktur' && (
            <StrukturKreditTab
              product={draft}
              onChange={handleDraftChange}
              errors={errors}
            />
          )}
          {activeTab === 'biaya' && (
            <BiayaTab
              product={draft}
              onChange={handleDraftChange}
              errors={errors}
            />
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Footer */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-[#E4E4E7] px-6 py-4 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleSecondaryAction}
          className="h-[44px] px-6 rounded-[12px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[14px] font-medium transition-colors cursor-pointer"
        >
          {activeTab === 'info' ? 'Batal' : 'Kembali'}
        </button>
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="h-[44px] px-6 rounded-[12px] bg-[#AD152E] hover:bg-[#931126] text-white text-[14px] font-medium transition-colors cursor-pointer"
        >
          {activeTab === 'biaya'
            ? mode === 'create'
              ? 'Tambah Produk'
              : 'Simpan Perubahan'
            : 'Selanjutnya'}
        </button>
      </div>
    </div>
  );
};
