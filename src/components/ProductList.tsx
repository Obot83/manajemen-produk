import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  PlusCircle,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { MasterProduct } from '../types/product';
import {
  formatRupiah,
  getProductBungaSummary,
  getProductJaminanSummary,
  getProductTenorSummary,
} from '../data/mockProducts';
import { CustomSelect } from './FormPrimitives';

interface ProductListProps {
  products: MasterProduct[];
  onAdd: () => void;
  onEdit: (product: MasterProduct) => void;
  onViewDetail: (product: MasterProduct) => void;
  onDeleteRequest: (product: MasterProduct) => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  onAdd,
  onEdit,
  onViewDetail,
  onDeleteRequest,
}) => {
  const [search, setSearch] = useState('');
  const [jaminanFilter, setJaminanFilter] = useState<string>('all');
  const [tenorFilter, setTenorFilter] = useState<string>('all');
  const [rangeFilter, setRangeFilter] = useState<string>('all');
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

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

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const matchName = p.namaProduk.toLowerCase().includes(q);
        const matchJaminan = getProductJaminanSummary(p).toLowerCase().includes(q);
        if (!matchName && !matchJaminan) return false;
      }

      if (jaminanFilter === 'dengan' && !p.terdapatJaminan) return false;
      if (jaminanFilter === 'tanpa' && p.terdapatJaminan) return false;

      if (tenorFilter === 'mingguan' && p.tenorUnit !== 'MINGGU') return false;
      if (tenorFilter === 'bulanan' && p.tenorUnit !== 'BULAN') return false;

      if (rangeFilter === 'small' && p.maxPlafon > 10000000) return false;
      if (rangeFilter === 'medium' && (p.maxPlafon <= 10000000 || p.maxPlafon > 100000000)) return false;
      if (rangeFilter === 'large' && p.maxPlafon <= 100000000) return false;

      return true;
    });
  }, [products, search, jaminanFilter, tenorFilter, rangeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage
  );

  return (
    <div className="p-5 md:p-6 flex-1">
      {/* Page Title & Breadcrumb */}
      <div className="mb-5">
        <h1 className="text-[24px] font-bold text-[#27272A] leading-8">
          Produk Pinjaman
        </h1>
        <div className="mt-1 flex items-center gap-1.5 text-[13px]">
          <span className="text-[#71717A]">Produk</span>
          <span className="text-[#A1A1AA]">/</span>
          <span className="text-[#AD152E] font-medium">Master Produk</span>
        </div>
      </div>

      {/* Filter & Action Toolbar */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-[300px]">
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

          {/* Filter: Jaminan */}
          <CustomSelect
            value={jaminanFilter}
            onChange={(val) => {
              setJaminanFilter(val);
              setCurrentPage(1);
            }}
            className="min-w-[132px]"
            options={[
              { value: 'all', label: 'Jaminan' },
              { value: 'dengan', label: 'Dengan Jaminan' },
              { value: 'tanpa', label: 'Tanpa Jaminan' },
            ]}
          />

          {/* Filter: Tenor */}
          <CustomSelect
            value={tenorFilter}
            onChange={(val) => {
              setTenorFilter(val);
              setCurrentPage(1);
            }}
            className="min-w-[116px]"
            options={[
              { value: 'all', label: 'Tenor' },
              { value: 'mingguan', label: 'Mingguan' },
              { value: 'bulanan', label: 'Bulanan' },
            ]}
          />

          {/* Filter: Range Pengajuan */}
          <CustomSelect
            value={rangeFilter}
            onChange={(val) => {
              setRangeFilter(val);
              setCurrentPage(1);
            }}
            className="min-w-[164px]"
            options={[
              { value: 'all', label: 'Range Pengajuan' },
              { value: 'small', label: '≤ Rp10.000.000' },
              { value: 'medium', label: 'Rp10 Jt - Rp100 Jt' },
              { value: 'large', label: '> Rp100.000.000' },
            ]}
          />
        </div>

        {/* Primary CTA Button */}
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-[12px] bg-[#AD152E] hover:bg-[#931126] text-white text-[13px] font-medium leading-none whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-[18px] h-[18px] shrink-0 block" />
          <span className="leading-none">Tambah Produk Pinjaman</span>
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-[16px] border border-[#E4E4E7] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto min-h-[340px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F4F5] text-[#71717A] text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4 rounded-l-[10px] w-[60px]">NO.</th>
                <th className="py-3 px-4">NAMA PRODUK</th>
                <th className="py-3 px-4">JAMINAN</th>
                <th className="py-3 px-4 text-right">TENOR</th>
                <th className="py-3 px-4 text-right">BUNGA</th>
                <th className="py-3 px-4 text-right">MINIMAL PENGAJUAN</th>
                <th className="py-3 px-4 text-right">MAKSIMAL PENGAJUAN</th>
                <th className="py-3 px-4">STATUS PRODUK</th>
                <th className="py-3 px-3 rounded-r-[10px] w-[52px]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px] text-[#27272A]">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#71717A]">
                    Tidak ada produk pinjaman yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product, idx) => {
                  const rowNum = (safePage - 1) * rowsPerPage + idx + 1;
                  const isMenuOpen = openMenuId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="py-4 px-4 text-[#52525B]">{rowNum}.</td>
                      <td className="py-4 px-4 font-medium text-[#27272A]">
                        {product.namaProduk}
                      </td>
                      <td className="py-4 px-4 text-[#52525B]">
                        {getProductJaminanSummary(product)}
                      </td>
                      <td className="py-4 px-4 text-right text-[#27272A]">
                        {getProductTenorSummary(product)}
                      </td>
                      <td className="py-4 px-4 text-right text-[#27272A]">
                        {getProductBungaSummary(product)}
                      </td>
                      <td className="py-4 px-4 text-right tabular-nums text-[#27272A]">
                        {formatRupiah(product.minPlafon)}
                      </td>
                      <td className="py-4 px-4 text-right tabular-nums text-[#27272A]">
                        {formatRupiah(product.maxPlafon)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col leading-tight">
                          <span
                            className={`text-[12px] font-semibold ${
                              product.status === 'AKTIF'
                                ? 'text-[#17C964]'
                                : 'text-[#71717A]'
                            }`}
                          >
                            {product.status}
                          </span>
                          <span className="text-[11px] text-[#71717A] mt-0.5">
                            {product.updatedAt}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-3 relative text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(isMenuOpen ? null : product.id);
                          }}
                          className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                          aria-label="Aksi produk"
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
                                onViewDetail(product);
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
                                onEdit(product);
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
                                onDeleteRequest(product);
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
              { value: 50, label: '50' },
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
    </div>
  );
};
