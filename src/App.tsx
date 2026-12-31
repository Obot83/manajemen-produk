import React, { useState, useEffect, useCallback } from 'react';
import { MasterProduct } from './types/product';
import { ProductScoringConfig } from './types/scoring';
import { StagingApprovalRule } from './types/stagingApproval';
import { createEmptyProduct, INITIAL_PRODUCTS } from './data/mockProducts';
import {
  createDefaultProductScoring,
  INITIAL_SCORING_CONFIGS,
} from './data/mockScoring';
import {
  getNominalDisplay,
  INITIAL_STAGING_APPROVALS,
} from './data/mockStagingApproval';
import { ActiveNavMenu, Layout } from './components/Layout';
import { ProductList } from './components/ProductList';
import { ProductForm } from './components/ProductForm';
import { ConfirmModal, ProductDetailModal, SuccessModal } from './components/Modals';
import { ScoringList } from './components/scoring/ScoringList';
import { ScoringForm } from './components/scoring/ScoringForm';
import { ScoringDetailModal } from './components/scoring/ScoringDetailModal';
import { StagingApprovalPage } from './components/staging/StagingApprovalPage';

type ViewMode = 'list' | 'create' | 'edit';

const STORAGE_KEY = 'top_backoffice_master_produk_v2';
const SCORING_STORAGE_KEY = 'top_backoffice_skoring_parameter_v1';
const STAGING_STORAGE_KEY = 'top_backoffice_staging_approval_v1';

function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function bumpMinorVersion(ver: string): string {
  const match = /^v(\d+)\.(\d+)$/.exec(ver);
  if (!match) return 'v1.1';
  return `v${match[1]}.${Number(match[2]) + 1}`;
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState<ActiveNavMenu>('master-produk');

  const [products, setProducts] = useState<MasterProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PRODUCTS;
  });

  const [scoringConfigs, setScoringConfigs] = useState<
    Record<string, ProductScoringConfig>
  >(() => {
    try {
      const saved = localStorage.getItem(SCORING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SCORING_CONFIGS;
  });

  // Master Produk view states
  const [view, setView] = useState<ViewMode>('list');
  const [editingProduct, setEditingProduct] = useState<MasterProduct | null>(null);
  const [detailProduct, setDetailProduct] = useState<MasterProduct | null>(null);
  const [pendingSubmit, setPendingSubmit] = useState<MasterProduct | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MasterProduct | null>(null);

  // Skoring Parameter view states
  const [editingScoringProduct, setEditingScoringProduct] =
    useState<MasterProduct | null>(null);
  const [detailScoringProduct, setDetailScoringProduct] =
    useState<MasterProduct | null>(null);
  const [pendingScoringSubmit, setPendingScoringSubmit] =
    useState<ProductScoringConfig | null>(null);

  // Staging Approval states
  const [stagingRules, setStagingRules] = useState<StagingApprovalRule[]>(() => {
    try {
      const saved = localStorage.getItem(STAGING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_STAGING_APPROVALS;
  });
  const [pendingStagingSave, setPendingStagingSave] = useState<{
    rule: StagingApprovalRule;
    mode: 'create' | 'edit';
  } | null>(null);
  const [pendingStagingDelete, setPendingStagingDelete] =
    useState<StagingApprovalRule | null>(null);

  // Success modal state
  const [successModal, setSuccessModal] = useState<{
    open: boolean;
    title: string;
    description: string;
  }>({ open: false, title: '', description: '' });

  // Toast notification state
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(SCORING_STORAGE_KEY, JSON.stringify(scoringConfigs));
    } catch {
      // ignore
    }
  }, [scoringConfigs]);

  useEffect(() => {
    try {
      localStorage.setItem(STAGING_STORAGE_KEY, JSON.stringify(stagingRules));
    } catch {
      // ignore
    }
  }, [stagingRules]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const getScoringConfigForProduct = (product: MasterProduct): ProductScoringConfig => {
    return (
      scoringConfigs[product.id] ??
      createDefaultProductScoring(product.id, product.terdapatJaminan, false)
    );
  };

  const handleNavigateMenu = (menu: ActiveNavMenu) => {
    setActiveMenu(menu);
    setView('list');
    setEditingProduct(null);
    setEditingScoringProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreate = () => {
    setEditingProduct(createEmptyProduct());
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (product: MasterProduct) => {
    setEditingProduct(JSON.parse(JSON.stringify(product)));
    setView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSave = () => {
    if (!pendingSubmit) return;
    const updatedItem: MasterProduct = {
      ...pendingSubmit,
      updatedAt: getTodayFormatted(),
    };

    if (view === 'create') {
      setProducts((prev) => [updatedItem, ...prev]);
      setPendingSubmit(null);
      setSuccessModal({
        open: true,
        title: 'Produk Baru Berhasil Ditambahkan',
        description: `${updatedItem.namaProduk} telah ditambahkan.`,
      });
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === updatedItem.id ? updatedItem : p))
      );
      setPendingSubmit(null);
      setSuccessModal({
        open: true,
        title: 'Produk Berhasil Diperbarui',
        description: `Perubahan pada ${updatedItem.namaProduk} telah disimpan.`,
      });
    }
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const deletedName = pendingDelete.namaProduk;
    setProducts((prev) => prev.filter((p) => p.id !== pendingDelete.id));
    setPendingDelete(null);
    showToast(`Produk "${deletedName}" berhasil dihapus.`);
  };

  const handleConfirmScoringSave = () => {
    if (!pendingScoringSubmit || !editingScoringProduct) return;
    const savedConfig: ProductScoringConfig = {
      ...pendingScoringSubmit,
      version: bumpMinorVersion(pendingScoringSubmit.version),
      updatedAt: getTodayFormatted(),
    };

    setScoringConfigs((prev) => ({
      ...prev,
      [savedConfig.productId]: savedConfig,
    }));
    const prodName = editingScoringProduct.namaProduk;
    setPendingScoringSubmit(null);
    setSuccessModal({
      open: true,
      title: 'Skoring Parameter Berhasil Disimpan',
      description: `Konfigurasi skoring untuk ${prodName} (${savedConfig.version}) telah diperbarui.`,
    });
  };

  const handleConfirmStagingSave = () => {
    if (!pendingStagingSave) return;
    const { rule, mode } = pendingStagingSave;
    const savedRule: StagingApprovalRule = {
      ...rule,
      updatedAt: getTodayFormatted(),
    };
    if (mode === 'create') {
      setStagingRules((prev) => [savedRule, ...prev]);
      setPendingStagingSave(null);
      setSuccessModal({
        open: true,
        title: 'Staging Approval Berhasil Ditambahkan',
        description: `Aturan ${savedRule.fitur} (${getNominalDisplay(savedRule)}) berhasil disimpan.`,
      });
    } else {
      setStagingRules((prev) =>
        prev.map((r) => (r.id === savedRule.id ? savedRule : r))
      );
      setPendingStagingSave(null);
      setSuccessModal({
        open: true,
        title: 'Staging Approval Berhasil Diedit',
        description: `Perubahan pada staging approval berhasil disimpan.`,
      });
    }
  };

  const handleConfirmStagingDelete = () => {
    if (!pendingStagingDelete) return;
    const label = `${pendingStagingDelete.fitur} (${getNominalDisplay(pendingStagingDelete)})`;
    setStagingRules((prev) =>
      prev.filter((r) => r.id !== pendingStagingDelete.id)
    );
    setPendingStagingDelete(null);
    showToast(`Staging Approval "${label}" berhasil dihapus.`);
  };

  const handleSuccessClose = useCallback(() => {
    setSuccessModal((s) => ({ ...s, open: false }));
    setView('list');
    setEditingProduct(null);
    setEditingScoringProduct(null);
  }, []);

  return (
    <Layout
      activeMenu={activeMenu}
      onNavigateMenu={handleNavigateMenu}
      onNotify={showToast}
    >
      {/* MENU 1: MASTER PRODUK */}
      {activeMenu === 'master-produk' && (
        <>
          {view === 'list' && (
            <ProductList
              products={products}
              onAdd={handleOpenCreate}
              onEdit={handleOpenEdit}
              onViewDetail={setDetailProduct}
              onDeleteRequest={setPendingDelete}
            />
          )}

          {(view === 'create' || view === 'edit') && editingProduct && (
            <ProductForm
              key={editingProduct.id}
              mode={view}
              initialProduct={editingProduct}
              onCancel={() => {
                setView('list');
                setEditingProduct(null);
              }}
              onSubmitRequest={(prod) => setPendingSubmit(prod)}
              onValidationError={showToast}
            />
          )}
        </>
      )}

      {/* MENU 2: SKORING PARAMETER */}
      {activeMenu === 'skoring-parameter' && (
        <>
          {!editingScoringProduct ? (
            <ScoringList
              products={products}
              scoringConfigs={scoringConfigs}
              onViewDetail={setDetailScoringProduct}
              onEdit={(prod) => {
                setEditingScoringProduct(prod);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
            <ScoringForm
              key={editingScoringProduct.id}
              product={editingScoringProduct}
              initialConfig={getScoringConfigForProduct(editingScoringProduct)}
              onCancel={() => setEditingScoringProduct(null)}
              onSubmitRequest={setPendingScoringSubmit}
              onValidationError={showToast}
            />
          )}
        </>
      )}

      {/* MENU 3: STAGING APPROVAL */}
      {activeMenu === 'staging-approval' && (
        <StagingApprovalPage
          rules={stagingRules}
          onSaveRequest={(rule, mode) => setPendingStagingSave({ rule, mode })}
          onDeleteRequest={setPendingStagingDelete}
          onValidationError={showToast}
        />
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onEdit={handleOpenEdit}
      />

      {/* Scoring Detail Modal */}
      <ScoringDetailModal
        product={detailScoringProduct}
        config={
          detailScoringProduct
            ? getScoringConfigForProduct(detailScoringProduct)
            : null
        }
        onClose={() => setDetailScoringProduct(null)}
        onEdit={(prod) => {
          setEditingScoringProduct(prod);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Save Confirmation Modal (Master Produk Create / Edit) */}
      <ConfirmModal
        open={!!pendingSubmit}
        title={
          view === 'create'
            ? 'Konfirmasi Tambah Produk'
            : 'Konfirmasi Edit Produk'
        }
        description={
          view === 'create'
            ? `Tambah produk baru ${pendingSubmit?.namaProduk ?? ''} ?`
            : `Simpan perubahan untuk produk ${pendingSubmit?.namaProduk ?? ''} ?`
        }
        onCancel={() => setPendingSubmit(null)}
        onConfirm={handleConfirmSave}
      />

      {/* Save Confirmation Modal (Skoring Parameter) */}
      <ConfirmModal
        open={!!pendingScoringSubmit}
        title="Konfirmasi Simpan Skoring Parameter"
        description={`Simpan perubahan konfigurasi Skoring Parameter (NEW & RO) untuk ${editingScoringProduct?.namaProduk ?? ''} ?`}
        onCancel={() => setPendingScoringSubmit(null)}
        onConfirm={handleConfirmScoringSave}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={!!pendingDelete}
        variant="danger"
        title="Konfirmasi Hapus Produk"
        description={`Apakah Anda yakin ingin menghapus produk ${pendingDelete?.namaProduk ?? ''} ?`}
        confirmLabel="Hapus"
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Save Confirmation Modal (Staging Approval) */}
      <ConfirmModal
        open={!!pendingStagingSave}
        title={
          pendingStagingSave?.mode === 'create'
            ? 'Konfirmasi Tambah Staging Approval'
            : 'Konfirmasi Edit Staging Approval'
        }
        description={
          pendingStagingSave?.mode === 'create'
            ? 'Simpan aturan staging approval baru?'
            : 'Simpan perubahan staging approval?'
        }
        onCancel={() => setPendingStagingSave(null)}
        onConfirm={handleConfirmStagingSave}
      />

      {/* Delete Confirmation Modal (Staging Approval) */}
      <ConfirmModal
        open={!!pendingStagingDelete}
        variant="danger"
        title="Konfirmasi Hapus Staging Approval"
        description="Hapus staging approval ini?"
        confirmLabel="Konfirmasi"
        onCancel={() => setPendingStagingDelete(null)}
        onConfirm={handleConfirmStagingDelete}
      />

      {/* Success Modal with 3s countdown */}
      <SuccessModal
        open={successModal.open}
        title={successModal.title}
        description={successModal.description}
        onClose={handleSuccessClose}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#27272A] text-white text-[13px] px-4 py-2.5 rounded-[12px] shadow-xl flex items-center gap-2">
          <span>{toast}</span>
        </div>
      )}
    </Layout>
  );
}
