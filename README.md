# Backoffice TOP Operator — Modul Manajemen Produk

Aplikasi web Backoffice untuk modul **Produk** (Master Produk, Skoring Parameter, dan Staging Approval) yang dibangun dengan React, TypeScript, Vite, dan Tailwind CSS berdasarkan desain Figma *Backoffice TOP Operator*.

## Fitur Utama
- **Master Produk:** Daftar produk pinjaman dengan pencarian, filter (Jaminan, Tenor, Range Pengajuan), form 3 tab (*Informasi Produk Pinjaman*, *Informasi Struktur Kredit* mode Reguler/Sertifikat & mode Paket UMI, *Biaya & Asuransi*), detail produk, dan modal konfirmasi/sukses.
- **Skoring Parameter:** Daftar produk berskoring, form konfigurasi profil `NEW` & `RO` (*Fatal Score*, *Umum Skor*, *Agunan Skor*, *Kategori Nilai Skor*, *Matrix Approval CBI & Non-CBI*, *Maks Approval Plafon*), dan modal detail skoring.
- **Staging Approval:** Daftar aturan approval transaksi (*Pencairan* & *Pelunasan*), filter Checker/Approver, serta modal Detail, Tambah/Edit dengan Approver dinamis, dan konfirmasi.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Build Produksi
```bash
npm run build
```
