import React, { useEffect, useState } from 'react';
import { Check, HelpCircle, X, Pencil, ShieldCheck, Layers, Wallet } from 'lucide-react';
import { MasterProduct } from '../types/product';
import {
  formatRupiah,
  getProductBungaSummary,
  getProductJaminanSummary,
  getProductTenorSummary,
} from '../data/mockProducts';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'warning' | 'danger';
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'warning',
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[380px] bg-white rounded-[16px] p-6 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div
          className={`w-[56px] h-[56px] rounded-full mx-auto mb-4 flex items-center justify-center text-white shadow-md ${
            variant === 'danger' ? 'bg-[#AD152E]' : 'bg-[#F5A524]'
          }`}
        >
          <HelpCircle className="w-8 h-8" />
        </div>
        <h3 className="text-[18px] font-bold text-[#27272A] leading-snug">
          {title}
        </h3>
        <p className="mt-2 text-[14px] text-[#71717A] leading-relaxed">
          {description}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-[44px] rounded-[12px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[14px] font-medium transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-[44px] rounded-[12px] text-white text-[14px] font-medium transition-colors cursor-pointer ${
              variant === 'danger'
                ? 'bg-[#AD152E] hover:bg-[#931126]'
                : 'bg-[#27272A] hover:bg-[#18181B]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface SuccessModalProps {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  open,
  title,
  description,
  onClose,
}) => {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!open) {
      setCountdown(3);
      return;
    }

    setCountdown(3);
    const interval = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[380px] bg-white rounded-[16px] p-6 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="w-[56px] h-[56px] rounded-[14px] bg-[#17C964] mx-auto mb-4 flex items-center justify-center text-white shadow-md">
          <Check className="w-8 h-8 stroke-[3]" />
        </div>
        <h3 className="text-[18px] font-bold text-[#27272A] leading-snug">
          {title}
        </h3>
        <p className="mt-2 text-[14px] text-[#71717A] leading-relaxed">
          {description}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full h-[44px] rounded-[12px] bg-[#27272A] hover:bg-[#18181B] text-white text-[14px] font-medium transition-colors cursor-pointer"
        >
          OK ({countdown})
        </button>
      </div>
    </div>
  );
};

interface ProductDetailModalProps {
  product: MasterProduct | null;
  onClose: () => void;
  onEdit: (product: MasterProduct) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onEdit,
}) => {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[740px] max-h-[88vh] bg-white rounded-[16px] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-[18px] font-bold text-[#27272A]">
                {product.namaProduk}
              </h3>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  product.status === 'AKTIF'
                    ? 'bg-[#E8FAF0] text-[#17C964]'
                    : 'bg-[#F4F4F5] text-[#71717A]'
                }`}
              >
                {product.status}
              </span>
            </div>
            <p className="text-[12px] text-[#71717A] mt-0.5">
              Diperbarui pada {product.updatedAt} &middot;{' '}
              {product.menggunakanSkoring
                ? 'Menggunakan Skoring'
                : 'Tanpa Skoring'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#71717A] hover:bg-[#F4F4F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-[13px]">
          {/* Section 1: Informasi Produk */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#27272A]">
              <Layers className="w-4 h-4 text-[#AD152E]" />
              <span>Informasi Produk Pinjaman</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAFAFA] rounded-[12px] p-4 border border-[#F4F4F5]">
              <div>
                <div className="text-[11px] text-[#71717A] uppercase font-medium">
                  Deskripsi Produk
                </div>
                <p className="mt-1 text-[#27272A] whitespace-pre-line leading-relaxed">
                  {product.deskripsiProduk || '-'}
                </p>
              </div>
              <div>
                <div className="text-[11px] text-[#71717A] uppercase font-medium">
                  Ketentuan
                </div>
                <p className="mt-1 text-[#27272A] whitespace-pre-line leading-relaxed">
                  {product.ketentuan || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Struktur Kredit */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#27272A]">
              <ShieldCheck className="w-4 h-4 text-[#AD152E]" />
              <span>Struktur Kredit &amp; Jaminan</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#FAFAFA] rounded-[12px] p-4 border border-[#F4F4F5]">
              <div>
                <div className="text-[11px] text-[#71717A]">Sistem Pembayaran</div>
                <div className="font-semibold text-[#27272A] mt-0.5">
                  {product.sistemPembayaran}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#71717A]">Plafon Pengajuan</div>
                <div className="font-semibold text-[#27272A] mt-0.5">
                  {formatRupiah(product.minPlafon)} – {formatRupiah(product.maxPlafon)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#71717A]">Tenor</div>
                <div className="font-semibold text-[#27272A] mt-0.5">
                  {getProductTenorSummary(product)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#71717A]">Bunga ({product.bungaType})</div>
                <div className="font-semibold text-[#27272A] mt-0.5">
                  {getProductBungaSummary(product)}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-[11px] text-[#71717A]">Jaminan</div>
                <div className="font-semibold text-[#27272A] mt-0.5">
                  {getProductJaminanSummary(product)}
                </div>
              </div>
            </div>

            {product.terdapatPaketProduk &&
              product.paketList &&
              product.paketList.length > 0 && (
                <div className="rounded-[12px] border border-[#E4E4E7] overflow-hidden">
                  <div className="bg-[#F4F4F5] px-3.5 py-2 text-[11px] font-semibold uppercase text-[#71717A]">
                    Daftar Paket Produk ({product.paketList.length})
                  </div>
                  <div className="divide-y divide-[#F4F4F5] bg-white">
                    {product.paketList.map((pkt) => (
                      <div
                        key={pkt.id}
                        className="px-3.5 py-2.5 flex flex-col gap-1 text-[12px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#27272A]">
                              {pkt.kodePaket}
                            </span>
                            <span className="text-[#52525B]">· {pkt.namaPaket}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F9EBEE] text-[#AD152E]">
                              {pkt.customerSegment ?? 'ALL'}
                            </span>
                          </div>
                          <div className="font-medium text-[#27272A] tabular-nums">
                            Plafon {formatRupiah(pkt.plafon)} · Cair{' '}
                            {formatRupiah(pkt.danaCair ?? 0)}
                          </div>
                        </div>
                        <div className="text-[11px] text-[#71717A] tabular-nums">
                          {pkt.tenor} {product.tenorUnit === 'MINGGU' ? 'Mgg' : 'Bln'} ·
                          Bunga {String(pkt.bunga).replace('.', ',')}% · Angsuran{' '}
                          {formatRupiah(pkt.angsuran)} · UTJ {formatRupiah(pkt.utj ?? 0)} ·
                          Admin {formatRupiah(pkt.biayaAdmin ?? 0)} · Asuransi{' '}
                          {formatRupiah(pkt.biayaAsuransi ?? 0)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {/* Section 3: Biaya & Asuransi */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#27272A]">
              <Wallet className="w-4 h-4 text-[#AD152E]" />
              <span>Manajemen Biaya &amp; Asuransi</span>
            </div>
            <div className="bg-[#FAFAFA] rounded-[12px] p-4 border border-[#F4F4F5] space-y-3">
              <div>
                <div className="text-[11px] text-[#71717A] mb-1.5">
                  Komponen Biaya Aktif ({product.selectedBiaya.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {product.selectedBiaya.map((b) => {
                    const cfg = product.biayaConfigs[b];
                    const modeLabel = cfg
                      ? cfg.mode === 'range'
                        ? `Range (${cfg.rangeSubType})`
                        : cfg.mode === 'fixed'
                        ? cfg.unit === 'rp'
                          ? formatRupiah(cfg.fixedValue)
                          : `${cfg.fixedValue}%`
                        : 'Free'
                      : '';
                    return (
                      <span
                        key={b}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#E4E4E7] text-[12px] text-[#27272A]"
                      >
                        <span className="font-medium">{b}</span>
                        {modeLabel && (
                          <span className="text-[#71717A]"> · {modeLabel}</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E4E4E7]">
                <div className="text-[11px] text-[#71717A] mb-1">Asuransi</div>
                {product.asuransi.enabled ? (
                  <div className="flex flex-wrap gap-2 text-[12px] text-[#27272A]">
                    {product.asuransi.kesehatan.enabled && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F9EBEE] text-[#AD152E] font-medium">
                        Kesehatan:{' '}
                        {product.asuransi.kesehatan.unit === 'rp'
                          ? formatRupiah(product.asuransi.kesehatan.value)
                          : `${product.asuransi.kesehatan.value}%`}
                      </span>
                    )}
                    {product.asuransi.kendaraan.enabled && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F9EBEE] text-[#AD152E] font-medium">
                        Kendaraan:{' '}
                        {product.asuransi.kendaraan.unit === 'rp'
                          ? formatRupiah(product.asuransi.kendaraan.value)
                          : `${product.asuransi.kendaraan.value}%`}
                      </span>
                    )}
                    {product.asuransi.jiwa.enabled && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F9EBEE] text-[#AD152E] font-medium">
                        Jiwa (sesuai master asuransi_jiwa)
                      </span>
                    )}
                    {product.asuransi.kebakaran.enabled && (
                      <span className="px-2.5 py-1 rounded-full bg-[#F9EBEE] text-[#AD152E] font-medium">
                        Kebakaran:{' '}
                        {product.asuransi.kebakaran.unit === 'rp'
                          ? formatRupiah(product.asuransi.kebakaran.value)
                          : `${product.asuransi.kebakaran.value}%`}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-[#71717A]">Tidak menggunakan asuransi</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E4E4E7] flex items-center justify-end gap-2.5 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] px-5 rounded-[10px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[13px] font-medium cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            className="h-[40px] px-5 rounded-[10px] bg-[#AD152E] hover:bg-[#931126] text-white text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Produk</span>
          </button>
        </div>
      </div>
    </div>
  );
};
