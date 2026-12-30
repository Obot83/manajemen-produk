import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Pencil, X } from 'lucide-react';
import { MasterProduct } from '../../types/product';
import { ProductScoringConfig, ScoringProfileType } from '../../types/scoring';
import {
  calcParamFinalScore,
  calcTotalFinalScore,
  calcTotalPersentase,
} from '../../data/mockScoring';
import {
  formatRupiah,
  getProductJaminanSummary,
  getProductTenorSummary,
} from '../../data/mockProducts';

interface ScoringDetailModalProps {
  product: MasterProduct | null;
  config: ProductScoringConfig | null;
  onClose: () => void;
  onEdit: (product: MasterProduct) => void;
}

export const ScoringDetailModal: React.FC<ScoringDetailModalProps> = ({
  product,
  config,
  onClose,
  onEdit,
}) => {
  const [tab, setTab] = useState<ScoringProfileType>('NEW');
  const [openFatal, setOpenFatal] = useState(true);
  const [openParams, setOpenParams] = useState(true);
  const [openMatrix, setOpenMatrix] = useState(true);

  if (!product || !config) return null;

  const profile = config.profiles[tab];
  const jaminanText = getProductJaminanSummary(product);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[780px] max-h-[88vh] bg-white rounded-[16px] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
          <div>
            <h3 className="text-[18px] font-bold text-[#27272A]">
              {product.namaProduk}
            </h3>
            <p className="text-[12px] text-[#71717A] mt-0.5">
              Skoring Parameter · Versi {config.version} · Diperbarui {config.updatedAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#71717A] hover:bg-[#F4F4F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-[13px]">
          {/* Pink Summary Banner (exact Figma style) */}
          <div className="rounded-[12px] bg-[#F9EBEE] px-4 py-3.5 flex flex-wrap gap-x-5 gap-y-2 text-[12px] font-medium text-[#27272A]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#AD152E] shrink-0" />
              Mulai dari {formatRupiah(product.minPlafon)} -{' '}
              {formatRupiah(product.maxPlafon)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#AD152E] shrink-0" />
              Opsi Tenor ({getProductTenorSummary(product)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#AD152E] shrink-0" />
              {jaminanText === '-'
                ? 'Tanpa Jaminan'
                : `Jaminan: ${jaminanText}`}
            </span>
            {profile.fatalScore.maxLtvEnabled && (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#AD152E] shrink-0" />
                LTV Maksimal {profile.fatalScore.maxLtv}%
              </span>
            )}
          </div>

          {/* Segmented NEW | RO Tab */}
          <div className="bg-[#F4F4F5] p-1 rounded-[10px] grid grid-cols-2 gap-1">
            {(['NEW', 'RO'] as ScoringProfileType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`py-2 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer ${
                  tab === t
                    ? 'bg-[#27272A] text-white'
                    : 'text-[#71717A] hover:text-[#27272A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Fatal Score Accordion */}
          <div className="border-b border-[#F4F4F5] pb-4">
            <button
              type="button"
              onClick={() => setOpenFatal((o) => !o)}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer"
            >
              <span className="text-[14px] font-semibold text-[#27272A]">
                Fatal Score
              </span>
              {openFatal ? (
                <ChevronUp className="w-4 h-4 text-[#71717A]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#71717A]" />
              )}
            </button>
            {openFatal && (
              <div className="mt-2.5 space-y-1.5 text-[13px]">
                {tab === 'RO' && profile.fatalScore.dpdEnabled && (
                  <div className="grid grid-cols-[180px_1fr]">
                    <span className="text-[#71717A]">DPD Maksimal</span>
                    <span className="font-medium text-[#27272A]">
                      {profile.fatalScore.dpdDays} Hari
                    </span>
                  </div>
                )}
                {tab === 'RO' && profile.fatalScore.tunggakanEnabled && (
                  <div className="grid grid-cols-[180px_1fr]">
                    <span className="text-[#71717A]">Tunggakan Maksimal</span>
                    <span className="font-medium text-[#27272A]">
                      {profile.fatalScore.tunggakanCount} Kali
                    </span>
                  </div>
                )}
                {profile.fatalScore.maxLtvEnabled && (
                  <div className="grid grid-cols-[180px_1fr]">
                    <span className="text-[#71717A]">Max LTV</span>
                    <span className="font-medium text-[#27272A]">
                      {profile.fatalScore.maxLtv}%
                    </span>
                  </div>
                )}
                {!profile.fatalScore.maxLtvEnabled &&
                  !(tab === 'RO' && (profile.fatalScore.dpdEnabled || profile.fatalScore.tunggakanEnabled)) && (
                    <span className="text-[#71717A]">Tidak ada batas fatal score aktif.</span>
                  )}
              </div>
            )}
          </div>

          {/* Parameter Skoring Accordion */}
          <div className="border-b border-[#F4F4F5] pb-4">
            <button
              type="button"
              onClick={() => setOpenParams((o) => !o)}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer"
            >
              <span className="text-[14px] font-semibold text-[#27272A]">
                Parameter Skoring
              </span>
              {openParams ? (
                <ChevronUp className="w-4 h-4 text-[#71717A]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#71717A]" />
              )}
            </button>

            {openParams && (
              <div className="mt-3 space-y-4">
                {profile.umumEnabled && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[13px] font-medium text-[#52525B]">
                      <span>Umum Skor</span>
                      <span className="text-[12px] text-[#71717A]">
                        Total Bobot: {calcTotalPersentase(profile.umumParams)}% · Final Skor:{' '}
                        <strong className="text-[#27272A]">
                          {calcTotalFinalScore(profile.umumParams)}
                        </strong>
                      </span>
                    </div>
                    <div className="rounded-[12px] border border-[#E4E4E7] overflow-hidden">
                      <table className="w-full text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="bg-[#F4F4F5] text-[#71717A] text-[11px] uppercase">
                            <th className="py-2 px-3">PARAMETER</th>
                            <th className="py-2 px-3">RANGE KATEGORI</th>
                            <th className="py-2 px-3 text-right">NILAI</th>
                            <th className="py-2 px-3 text-right">BOBOT</th>
                            <th className="py-2 px-3 text-right">FINAL SKOR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F4F5]">
                          {profile.umumParams
                            .filter((p) => p.enabled)
                            .map((param) => (
                              <tr key={param.id} className="align-top">
                                <td className="py-2.5 px-3 font-medium text-[#27272A]">
                                  {param.name}
                                  {param.subtitle && (
                                    <div className="text-[11px] font-normal text-[#71717A]">
                                      {param.subtitle}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 space-y-1 text-[#52525B]">
                                  {param.options.map((o) => (
                                    <div key={o.id}>{o.label}</div>
                                  ))}
                                </td>
                                <td className="py-2.5 px-3 space-y-1 text-right tabular-nums text-[#27272A]">
                                  {param.options.map((o) => (
                                    <div key={o.id}>{o.nilai}</div>
                                  ))}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-[#27272A]">
                                  {param.persentase}%
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-[#27272A]">
                                  {calcParamFinalScore(param)}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {profile.agunanEnabled && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[13px] font-medium text-[#52525B]">
                      <span>Agunan Skor</span>
                      <span className="text-[12px] text-[#71717A]">
                        Total Bobot: {calcTotalPersentase(profile.agunanParams)}% · Final Skor:{' '}
                        <strong className="text-[#27272A]">
                          {calcTotalFinalScore(profile.agunanParams)}
                        </strong>
                      </span>
                    </div>
                    <div className="rounded-[12px] border border-[#E4E4E7] p-3 flex flex-wrap gap-2">
                      {profile.agunanParams
                        .filter((p) => p.enabled)
                        .map((p) => (
                          <span
                            key={p.id}
                            className="px-2.5 py-1 rounded-full bg-[#FAFAFA] border border-[#E4E4E7] text-[12px] text-[#27272A]"
                          >
                            {p.name} ({p.persentase}% · {calcParamFinalScore(p)})
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Matrix & Maks Approval Summary */}
          <div>
            <button
              type="button"
              onClick={() => setOpenMatrix((o) => !o)}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer"
            >
              <span className="text-[14px] font-semibold text-[#27272A]">
                Ringkasan Approval ({profile.gunakanCreditBureau ? 'CBI & Non-CBI' : 'Non-CBI'})
              </span>
              {openMatrix ? (
                <ChevronUp className="w-4 h-4 text-[#71717A]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#71717A]" />
              )}
            </button>

            {openMatrix && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-[12px] border border-[#E4E4E7] p-3 space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase text-[#71717A]">
                    Non-CBI Risk Grading
                  </div>
                  {profile.umumBands.map((ub) => (
                    <div
                      key={ub.level}
                      className="flex items-center justify-between text-[12px]"
                    >
                      <span className="text-[#52525B]">
                        Kategori {ub.level} ({ub.min}–{ub.max})
                      </span>
                      <span className="font-medium text-[#27272A]">
                        {profile.matrixNonCbi[String(ub.level)] || '-'}
                      </span>
                    </div>
                  ))}
                </div>

                {profile.agunanEnabled && (
                  <div className="rounded-[12px] border border-[#E4E4E7] p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase text-[#71717A]">
                      Maks Approval Plafon
                    </div>
                    {profile.maksApprovalPlafon.map((row) => (
                      <div
                        key={row.agunanLevel}
                        className="flex items-center justify-between text-[12px]"
                      >
                        <span className="text-[#52525B]">
                          Skor Agunan Kategori {row.agunanLevel}
                        </span>
                        <span className="font-semibold text-[#AD152E]">
                          {row.persentase}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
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
            <span>Edit Skoring</span>
          </button>
        </div>
      </div>
    </div>
  );
};
