import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { StagingApprovalRule, StagingFitur } from '../../types/stagingApproval';
import {
  APPROVER_OPTIONS,
  CHECKER_OPTIONS,
  getNominalDisplay,
  PELUNASAN_KATEGORI_OPTIONS,
} from '../../data/mockStagingApproval';
import { CustomSelect, NumberStepperInput } from '../FormPrimitives';
import { ConfirmModal } from '../Modals';

interface StagingApprovalPageProps {
  rules: StagingApprovalRule[];
  onSaveRequest: (rule: StagingApprovalRule, mode: 'create' | 'edit') => void;
  onDeleteRequest: (rule: StagingApprovalRule) => void;
  onValidationError: (msg: string) => void;
}

export const StagingApprovalPage: React.FC<StagingApprovalPageProps> = ({
  rules,
  onSaveRequest,
  onDeleteRequest,
  onValidationError,
}) => {
  const [search, setSearch] = useState('');
  const [checkerFilter, setCheckerFilter] = useState('all');
  const [approver1Filter, setApprover1Filter] = useState('all');
  const [approver2Filter, setApprover2Filter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Modals
  const [detailRule, setDetailRule] = useState<StagingApprovalRule | null>(null);
  const [editorState, setEditorState] = useState<{
    mode: 'create' | 'edit';
    originalJson: string;
    draft: StagingApprovalRule;
  } | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const uniqueCheckers = useMemo(
    () => Array.from(new Set(rules.map((r) => r.checker).filter(Boolean))),
    [rules]
  );
  const uniqueApprover1 = useMemo(
    () => Array.from(new Set(rules.map((r) => r.approvers[0]).filter(Boolean))),
    [rules]
  );
  const uniqueApprover2 = useMemo(
    () => Array.from(new Set(rules.map((r) => r.approvers[1]).filter(Boolean))),
    [rules]
  );

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const hay = `${r.fitur} ${getNominalDisplay(r)} ${r.checker} ${r.approvers.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (checkerFilter !== 'all' && r.checker !== checkerFilter) return false;
      if (approver1Filter !== 'all' && (r.approvers[0] ?? '-') !== approver1Filter)
        return false;
      if (approver2Filter !== 'all' && (r.approvers[1] ?? '-') !== approver2Filter)
        return false;
      return true;
    });
  }, [rules, search, checkerFilter, approver1Filter, approver2Filter]);

  const totalPages = Math.max(1, Math.ceil(filteredRules.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRules = filteredRules.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  const openCreateModal = () => {
    const empty: StagingApprovalRule = {
      id: `sa-${Date.now()}`,
      fitur: 'Pencairan',
      minNominal: 50000000,
      maxNominal: 500000000,
      checker: 'Ana',
      approvers: ['Ridwan'],
      updatedAt: '',
    };
    setEditorState({
      mode: 'create',
      originalJson: JSON.stringify(empty),
      draft: empty,
    });
  };

  const openEditModal = (rule: StagingApprovalRule) => {
    const copy: StagingApprovalRule = JSON.parse(JSON.stringify(rule));
    setEditorState({
      mode: 'edit',
      originalJson: JSON.stringify(copy),
      draft: copy,
    });
  };

  const isEditorDirty = editorState
    ? JSON.stringify(editorState.draft) !== editorState.originalJson
    : false;

  const requestCloseEditor = () => {
    if (editorState && editorState.mode === 'edit' && isEditorDirty) {
      setConfirmDiscardOpen(true);
    } else {
      setEditorState(null);
    }
  };

  const updateDraft = (patch: Partial<StagingApprovalRule>) => {
    setEditorState((prev) =>
      prev ? { ...prev, draft: { ...prev.draft, ...patch } } : prev
    );
  };

  const handleSaveClick = () => {
    if (!editorState) return;
    const d = editorState.draft;
    if (!d.checker.trim()) {
      onValidationError('Checker wajib dipilih.');
      return;
    }
    if (d.fitur === 'Pencairan') {
      const min = d.minNominal ?? 0;
      const max = d.maxNominal ?? 0;
      if (max > 0 && min > max) {
        onValidationError('Min Nominal Transaksi tidak boleh melebihi Max Nominal Transaksi.');
        return;
      }
    } else if (!d.pelunasanKategori) {
      onValidationError('Kategori Pelunasan wajib dipilih.');
      return;
    }

    const cleanedApprovers = d.approvers.filter(Boolean);
    const toSave: StagingApprovalRule = {
      ...d,
      approvers: cleanedApprovers,
      displayNominal: undefined,
    };

    const mode = editorState.mode;
    setEditorState(null);
    onSaveRequest(toSave, mode);
  };

  return (
    <div className="p-5 md:p-6 flex-1">
      {/* Header & Breadcrumb */}
      <div className="mb-5">
        <h1 className="text-[24px] font-bold text-[#27272A] leading-8">
          Staging Approval
        </h1>
        <div className="mt-1 flex items-center gap-1.5 text-[13px]">
          <span className="text-[#71717A]">Produk</span>
          <span className="text-[#A1A1AA]">/</span>
          <span className="text-[#AD152E] font-medium">Staging Approval</span>
        </div>
      </div>

      {/* Filter & Action Toolbar */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="relative w-full sm:w-[280px]">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari di sini..."
              className="w-full h-[44px] pl-4 pr-10 rounded-[12px] bg-white border border-[#E4E4E7] text-[14px] text-[#27272A] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#AD152E] transition-colors"
            />
            <Search className="w-4 h-4 text-[#71717A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <CustomSelect
            value={checkerFilter}
            onChange={(val) => {
              setCheckerFilter(val);
              setCurrentPage(1);
            }}
            className="min-w-[126px]"
            options={[
              { value: 'all', label: 'Checker' },
              ...uniqueCheckers.map((c) => ({ value: c, label: c })),
            ]}
          />

          <CustomSelect
            value={approver1Filter}
            onChange={(val) => {
              setApprover1Filter(val);
              setCurrentPage(1);
            }}
            className="min-w-[138px]"
            options={[
              { value: 'all', label: 'Approver 1' },
              ...uniqueApprover1.map((a) => ({ value: a, label: a })),
            ]}
          />

          <CustomSelect
            value={approver2Filter}
            onChange={(val) => {
              setApprover2Filter(val);
              setCurrentPage(1);
            }}
            className="min-w-[138px]"
            options={[
              { value: 'all', label: 'Approver 2' },
              ...uniqueApprover2.map((a) => ({ value: a, label: a })),
            ]}
          />
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-[12px] bg-[#AD152E] hover:bg-[#931126] text-white text-[13px] font-medium leading-none whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-[18px] h-[18px] shrink-0 block" />
          <span className="leading-none">Tambah Staging Approval</span>
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-[16px] border border-[#E4E4E7] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto min-h-[340px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F4F5] text-[#71717A] text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4 rounded-l-[10px] w-[60px]">NO.</th>
                <th className="py-3 px-4">FITUR</th>
                <th className="py-3 px-4">NOMINAL TRANSAKSI</th>
                <th className="py-3 px-4">CHECKER (VALIDASI)</th>
                <th className="py-3 px-4">APPROVER 1 (PUTUSAN)</th>
                <th className="py-3 px-4">APPROVER 2 (FINAL)</th>
                <th className="py-3 px-3 rounded-r-[10px] w-[52px]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px] text-[#27272A]">
              {paginatedRules.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#71717A]">
                    Tidak ada aturan Staging Approval yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginatedRules.map((rule, idx) => {
                  const rowNum = (safePage - 1) * rowsPerPage + idx + 1;
                  const isMenuOpen = openMenuId === rule.id;
                  const extraCount =
                    rule.approvers.length > 2 ? rule.approvers.length - 2 : 0;

                  return (
                    <tr
                      key={rule.id}
                      className="hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="py-4 px-4 text-[#52525B]">{rowNum}.</td>
                      <td className="py-4 px-4 font-medium text-[#27272A]">
                        {rule.fitur}
                      </td>
                      <td className="py-4 px-4 text-[#27272A]">
                        {getNominalDisplay(rule)}
                      </td>
                      <td className="py-4 px-4 text-[#27272A]">
                        {rule.checker || '-'}
                      </td>
                      <td className="py-4 px-4 text-[#27272A]">
                        {rule.approvers[0] || '-'}
                      </td>
                      <td className="py-4 px-4 text-[#27272A]">
                        <span>{rule.approvers[1] || '-'}</span>
                        {extraCount > 0 && (
                          <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F4F4F5] text-[#52525B]">
                            +{extraCount} lagi
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-3 relative text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(isMenuOpen ? null : rule.id);
                          }}
                          className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                          aria-label="Aksi staging approval"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            ref={menuRef}
                            className="absolute right-4 top-12 z-20 w-[164px] bg-white rounded-[12px] border border-[#E4E4E7] shadow-[0_10px_25px_rgba(0,0,0,0.08)] py-1.5 text-left"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDetailRule(rule);
                              }}
                              className="w-full px-3.5 py-2 text-[13px] text-[#27272A] hover:bg-[#F4F4F5] flex items-center gap-2.5 cursor-pointer"
                            >
                              <Eye className="w-4 h-4 text-[#52525B]" />
                              <span>Lihat Detail</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                openEditModal(rule);
                              }}
                              className="w-full px-3.5 py-2 text-[13px] text-[#27272A] hover:bg-[#F4F4F5] flex items-center gap-2.5 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4 text-[#52525B]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onDeleteRequest(rule);
                              }}
                              className="w-full px-3.5 py-2 text-[13px] text-[#AD152E] hover:bg-[#FEF2F2] flex items-center gap-2.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4 text-[#AD152E]" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#71717A]">
        <div className="flex items-center gap-2.5">
          <span>Baris per halaman</span>
          <CustomSelect
            size="sm"
            dropUp
            className="w-[74px]"
            value={rowsPerPage}
            onChange={(val) => {
              setRowsPerPage(Number(val));
              setCurrentPage(1);
            }}
            options={[
              { value: 5, label: '5' },
              { value: 10, label: '10' },
              { value: 25, label: '25' },
            ]}
          />
        </div>

        <div className="flex items-center gap-1 bg-[#F4F4F5] p-1 rounded-[12px]">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#52525B] hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`w-8 h-8 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer ${
                page === safePage
                  ? 'bg-[#27272A] text-white shadow-xs'
                  : 'text-[#52525B] hover:bg-white'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#52525B] hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* DETAIL MODAL (matches Figma Detail Staging Approval) */}
      {detailRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-[540px] bg-white rounded-[16px] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#F4F4F5]">
              <h3 className="text-[16px] font-bold text-[#27272A]">
                Detail Staging Approval
              </h3>
              <button
                type="button"
                onClick={() => setDetailRule(null)}
                className="w-7 h-7 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#71717A] hover:bg-[#F4F4F5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 max-h-[70vh] overflow-y-auto">
              <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                <div className="text-[11px] text-[#71717A]">Fitur</div>
                <div className="text-[13px] font-medium text-[#27272A] mt-0.5">
                  {detailRule.fitur}
                </div>
              </div>

              {detailRule.fitur === 'Pencairan' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div className="text-[11px] text-[#71717A]">
                      Min Nominal Transaksi
                    </div>
                    <div className="text-[13px] font-medium text-[#27272A] mt-0.5 tabular-nums">
                      Rp {(detailRule.minNominal ?? 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div className="text-[11px] text-[#71717A]">
                      Max Nominal Transaksi
                    </div>
                    <div className="text-[13px] font-medium text-[#27272A] mt-0.5 tabular-nums">
                      {detailRule.maxNominal
                        ? `Rp ${detailRule.maxNominal.toLocaleString('id-ID')}`
                        : 'Tidak dibatasi'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                  <div className="text-[11px] text-[#71717A]">
                    Kategori Pelunasan
                  </div>
                  <div className="text-[13px] font-medium text-[#27272A] mt-0.5">
                    {getNominalDisplay(detailRule)}
                  </div>
                </div>
              )}

              <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                <div className="text-[11px] text-[#71717A]">Checker</div>
                <div className="text-[13px] font-medium text-[#27272A] mt-0.5">
                  {detailRule.checker || '-'}
                </div>
              </div>

              {detailRule.approvers.length === 0 ? (
                <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5">
                  <div className="text-[11px] text-[#71717A]">Approver</div>
                  <div className="text-[13px] text-[#71717A] mt-0.5">
                    Tanpa Approver tambahan (cukup validasi Checker)
                  </div>
                </div>
              ) : (
                detailRule.approvers.map((app, i) => (
                  <div
                    key={`${app}-${i}`}
                    className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5"
                  >
                    <div className="text-[11px] text-[#71717A]">
                      Approver {i + 1}
                    </div>
                    <div className="text-[13px] font-medium text-[#27272A] mt-0.5">
                      {app}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#F4F4F5] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDetailRule(null)}
                className="h-[40px] px-5 rounded-[10px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[13px] font-medium cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailRule;
                  setDetailRule(null);
                  openEditModal(target);
                }}
                className="h-[40px] px-5 rounded-[10px] bg-[#27272A] hover:bg-[#18181B] text-white text-[13px] font-medium cursor-pointer"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL (matches Figma Edit Staging Approval) */}
      {editorState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-[540px] bg-white rounded-[16px] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#F4F4F5]">
              <h3 className="text-[16px] font-bold text-[#27272A]">
                {editorState.mode === 'create'
                  ? 'Tambah Staging Approval'
                  : 'Edit Staging Approval'}
              </h3>
              <button
                type="button"
                onClick={requestCloseEditor}
                className="w-7 h-7 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#71717A] hover:bg-[#F4F4F5] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 max-h-[68vh] overflow-y-auto">
              {/* Fitur */}
              <CustomSelect
                label="Fitur"
                value={editorState.draft.fitur}
                onChange={(val) => {
                  const nextFitur = val as StagingFitur;
                  updateDraft({
                    fitur: nextFitur,
                    pelunasanKategori:
                      nextFitur === 'Pelunasan'
                        ? editorState.draft.pelunasanKategori ||
                          PELUNASAN_KATEGORI_OPTIONS[0]
                        : undefined,
                  });
                }}
                options={[
                  { value: 'Pencairan', label: 'Pencairan' },
                  { value: 'Pelunasan', label: 'Pelunasan' },
                ]}
              />

              {/* Nominal Transaksi / Kategori Pelunasan */}
              {editorState.draft.fitur === 'Pencairan' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <NumberStepperInput
                    label="Min Nominal Transaksi"
                    prefix="Rp"
                    value={editorState.draft.minNominal ?? 0}
                    step={5000000}
                    onChange={(v) => updateDraft({ minNominal: v })}
                  />
                  <NumberStepperInput
                    label="Max Nominal Transaksi (0 = tanpa batas)"
                    prefix="Rp"
                    value={editorState.draft.maxNominal ?? 0}
                    step={10000000}
                    onChange={(v) =>
                      updateDraft({ maxNominal: v > 0 ? v : null })
                    }
                  />
                </div>
              ) : (
                <CustomSelect
                  label="Kategori Pelunasan"
                  value={
                    editorState.draft.pelunasanKategori ||
                    PELUNASAN_KATEGORI_OPTIONS[0]
                  }
                  onChange={(val) => updateDraft({ pelunasanKategori: val })}
                  options={PELUNASAN_KATEGORI_OPTIONS.map((opt) => ({
                    value: opt,
                    label: opt,
                  }))}
                />
              )}

              {/* Checker */}
              <CustomSelect
                label="Checker"
                value={editorState.draft.checker}
                onChange={(val) => updateDraft({ checker: val })}
                options={CHECKER_OPTIONS.map((c) => ({ value: c, label: c }))}
              />

              {/* Dynamic Approvers */}
              {editorState.draft.approvers.map((app, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <CustomSelect
                    label={`Approver ${idx + 1}`}
                    className="flex-1"
                    value={app}
                    onChange={(val) => {
                      const next = [...editorState.draft.approvers];
                      next[idx] = val;
                      updateDraft({ approvers: next });
                    }}
                    options={APPROVER_OPTIONS.map((opt) => ({
                      value: opt,
                      label: opt,
                    }))}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = editorState.draft.approvers.filter(
                        (_, i) => i !== idx
                      );
                      updateDraft({ approvers: next });
                    }}
                    title="Hapus Approver"
                    className="w-10 h-10 rounded-[10px] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#AD152E] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {/* Tambah Approver button */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    const unused =
                      APPROVER_OPTIONS.find(
                        (opt) => !editorState.draft.approvers.includes(opt)
                      ) ?? APPROVER_OPTIONS[0];
                    updateDraft({
                      approvers: [...editorState.draft.approvers, unused],
                    });
                  }}
                  className="h-[38px] px-4 rounded-[10px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-[#52525B]" />
                  <span>Tambah Approver</span>
                </button>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#F4F4F5] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={requestCloseEditor}
                className="h-[40px] px-5 rounded-[10px] border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#27272A] text-[13px] font-medium cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={editorState.mode === 'edit' && !isEditorDirty}
                onClick={handleSaveClick}
                className="h-[40px] px-5 rounded-[10px] bg-[#27272A] hover:bg-[#18181B] disabled:bg-[#D4D4D8] disabled:text-[#71717A] text-white text-[13px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discard Edit Confirmation Modal (matches Figma Batalkan Edit Staging Approval?) */}
      <ConfirmModal
        open={confirmDiscardOpen}
        title="Batalkan Edit Staging Approval?"
        description="Perubahan yang telah di-assign tidak dapat disimpan."
        cancelLabel="Kembali"
        confirmLabel="Batalkan"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          setEditorState(null);
        }}
      />
    </div>
  );
};
