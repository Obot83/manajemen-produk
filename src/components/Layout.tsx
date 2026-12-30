import React, { useState } from 'react';
import {
  Users,
  Building2,
  Package,
  ClipboardList,
  Briefcase,
  FileText,
  History,
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export type ActiveNavMenu =
  | 'master-produk'
  | 'skoring-parameter'
  | 'staging-approval';

interface LayoutProps {
  children: React.ReactNode;
  activeMenu: ActiveNavMenu;
  onNavigateMenu: (menu: ActiveNavMenu) => void;
  onNotify?: (msg: string) => void;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  items?: { id: string; label: string; active?: boolean }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'manajemen-user',
    label: 'Manajemen User',
    icon: <Users className="w-[18px] h-[18px]" />,
    items: [
      { id: 'aplikasi', label: 'Aplikasi' },
      { id: 'backoffice', label: 'Backoffice' },
    ],
  },
  {
    id: 'internal',
    label: 'Internal',
    icon: <Building2 className="w-[18px] h-[18px]" />,
    items: [
      { id: 'cabang', label: 'Cabang' },
      { id: 'target', label: 'Target' },
      { id: 'notifikasi-aplikasi', label: 'Notifikasi Aplikasi' },
    ],
  },
  {
    id: 'produk',
    label: 'Produk',
    icon: <Package className="w-[18px] h-[18px]" />,
    items: [
      { id: 'master-produk', label: 'Master Produk', active: true },
      { id: 'skoring-parameter', label: 'Skoring Parameter' },
      { id: 'staging-approval', label: 'Staging Approval' },
    ],
  },
  {
    id: 'leads',
    label: 'Leads',
    icon: <ClipboardList className="w-[18px] h-[18px]" />,
    items: [
      { id: 'daftar-leads', label: 'Daftar Leads' },
      { id: 'pencairan', label: 'Pencairan' },
      { id: 'penutupan-pengajuan', label: 'Penutupan Pengajuan' },
      { id: 'kontrak-lunas', label: 'Kontrak Lunas' },
    ],
  },
  {
    id: 'tugas',
    label: 'Tugas',
    icon: <Briefcase className="w-[18px] h-[18px]" />,
    items: [
      { id: 'assign', label: 'Assign' },
      { id: 'delegasi', label: 'Delegasi' },
    ],
  },
  {
    id: 'report',
    label: 'Report',
    icon: <FileText className="w-[18px] h-[18px]" />,
    items: [
      { id: 'menu-1', label: 'Menu 1' },
      { id: 'menu-2', label: 'Menu 2' },
    ],
  },
  {
    id: 'audit-trails',
    label: 'Audit Trails',
    icon: <History className="w-[18px] h-[18px]" />,
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: <Settings className="w-[18px] h-[18px]" />,
    items: [
      { id: 'akun', label: 'Akun' },
      { id: 'aplikasi-setting', label: 'Aplikasi' },
      { id: 'wilayah', label: 'Wilayah' },
    ],
  },
];

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeMenu,
  onNavigateMenu,
  onNotify,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'manajemen-user': true,
    internal: true,
    produk: true,
    leads: true,
    tugas: true,
    report: true,
    pengaturan: true,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMenuClick = (itemId: string, label: string) => {
    if (itemId === 'master-produk') {
      onNavigateMenu('master-produk');
    } else if (itemId === 'skoring-parameter') {
      onNavigateMenu('skoring-parameter');
    } else if (itemId === 'staging-approval') {
      onNavigateMenu('staging-approval');
    } else if (onNotify) {
      onNotify(
        `Menu "${label}" berada di luar cakupan prototype (fokus: Modul Produk).`
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      {/* Top Bar — exact Figma spec: 72px height, white bg, zinc-200 border */}
      <header className="sticky top-0 z-30 h-[72px] bg-white border-b border-[#E4E4E7] shadow-[0px_1px_1px_rgba(0,0,0,0.05)] flex items-center justify-between">
        {/* Left brand zone matching sidebar width */}
        <div
          className={`h-full flex items-center justify-between px-3 transition-all duration-200 ${
            collapsed ? 'w-[76px]' : 'w-[240px]'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigateMenu('master-produk')}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <img
              src="/logo-top.svg"
              alt="TOP Operator Logo"
              className="w-[38px] h-[38px] shrink-0 object-contain"
            />
            {!collapsed && (
              <div className="flex flex-col text-[14px] font-semibold leading-[20px] text-[#27272A]">
                <span>Backoffice</span>
                <span>TOP Operator</span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="w-6 h-6 rounded-[6px] border border-[#D4D4D8] flex items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Right User Profile */}
        <div className="flex items-center gap-2.5 px-5 h-full">
          <div className="w-10 h-10 rounded-full bg-[#27272A] flex items-center justify-center text-white text-[12px] font-medium select-none">
            SA
          </div>
          <span className="text-[14px] text-[#27272A] font-normal hidden sm:inline">
            Super Admin
          </span>
          <ChevronDown className="w-4 h-4 text-[#71717A]" />
        </div>
      </header>

      {/* Body: Floating Sidebar + Main Content */}
      <div className="flex flex-1 min-h-[calc(100vh-72px)] bg-[#F7F7F8]">
        {/* Floating Sidebar */}
        <aside
          className={`sticky top-[88px] self-start ml-4 my-4 h-[calc(100vh-104px)] bg-white rounded-[16px] border border-[#E4E4E7]/90 shadow-[0_6px_24px_rgba(24,24,27,0.05)] shrink-0 transition-all duration-200 overflow-y-auto ${
            collapsed ? 'w-[72px] px-2 py-4' : 'w-[240px] px-3 py-4'
          }`}
        >
          <nav className="space-y-1">
            {NAV_GROUPS.map((group) => {
              const isProduk = group.id === 'produk';
              const isOpen = !!openGroups[group.id];

              if (collapsed) {
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() =>
                      isProduk
                        ? onNavigateMenu('master-produk')
                        : onNotify?.(
                            `Menu "${group.label}" berada di luar cakupan prototype (fokus: Master Produk & Skoring Parameter).`
                          )
                    }
                    title={group.label}
                    className={`w-full h-10 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer ${
                      isProduk
                        ? 'bg-[#F9EBEE] text-[#AD152E]'
                        : 'text-[#52525B] hover:bg-[#F4F4F5]'
                    }`}
                  >
                    {group.icon}
                  </button>
                );
              }

              return (
                <div
                  key={group.id}
                  className={
                    isProduk
                      ? 'bg-[#F9EBEE] rounded-[12px] py-1.5 px-1 my-1'
                      : 'py-0.5'
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      group.items
                        ? toggleGroup(group.id)
                        : handleMenuClick(group.id, group.label)
                    }
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[13px] transition-colors cursor-pointer ${
                      isProduk
                        ? 'text-[#AD152E] font-semibold'
                        : 'text-[#52525B] font-medium hover:bg-[#F4F4F5]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={isProduk ? 'text-[#AD152E]' : 'text-[#71717A]'}>
                        {group.icon}
                      </span>
                      <span>{group.label}</span>
                    </span>
                    {group.items &&
                      (isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 opacity-70" />
                      ))}
                  </button>

                  {group.items && isOpen && (
                    <div className="mt-0.5 space-y-0.5 pl-9 pr-2 pb-1">
                      {group.items.map((item) => {
                        const isActive = item.id === activeMenu;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleMenuClick(item.id, item.label)}
                            className={`w-full text-left py-1.5 px-2 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                              isActive
                                ? 'text-[#AD152E] font-semibold'
                                : isProduk
                                ? 'text-[#52525B] hover:text-[#AD152E]'
                                : 'text-[#52525B] hover:text-[#27272A] hover:bg-[#F4F4F5]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">{children}</main>
      </div>
    </div>
  );
};
