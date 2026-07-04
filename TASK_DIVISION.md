# 📋 Pembagian Tugas — Tim 5 Orang

Pembagian ini mengikuti struktur folder yang sudah ada, supaya **satu folder = satu
penanggung jawab** dan tidak ada 2 orang mengedit file yang sama di waktu bersamaan
(mengurangi merge conflict di Git).

---

## 1. Person A — Project Lead / Auth & Shared Components
**Kenapa dia paling cocok pegang ini:** perlu orang yang paham struktur project
secara keseluruhan karena semua orang bergantung pada file-nya di awal.

**File tanggung jawab:**
- `app/index.tsx`, `app/login.tsx`, `app/register.tsx`, `app/lupa_password.tsx`, `app/logout.tsx`
- `app/_layout.tsx` (navigator utama)
- `components/Header.tsx`, `components/BottomNav.tsx`, `components/UI.tsx` (**navbar & footer/tab bar ada di sini**)
- `constants/theme.ts` (warna, spacing — sumber kebenaran desain)
- `config/firebase.ts` + setup Firebase Authentication (role: admin/kasir/kitchen)
- Mengatur repo GitHub: branch protection, review PR, merge ke `main`

---

## 2. Person B — Admin: Master Data
**Fokus:** data induk yang jarang berubah tapi jadi dasar semua transaksi.

**File tanggung jawab:**
- `app/admin/kategori_menu.tsx`
- `app/admin/menu.tsx`
- `app/admin/meja.tsx`
- `app/admin/pelanggan.tsx`
- `app/admin/pengaturan.tsx`

---

## 3. Person C — Admin: Transaksi & Laporan
**Fokus:** monitoring transaksi dan laporan bisnis, biasanya butuh chart/statistik.

**File tanggung jawab:**
- `app/admin/dashboard.tsx`
- `app/admin/pesanan.tsx`
- `app/admin/dapur.tsx`
- `app/admin/pembayaran.tsx`
- `app/admin/laporan_penjualan.tsx`, `laporan_menu.tsx`, `laporan_pesanan.tsx`
- `app/admin/profil.tsx`

---

## 4. Person D — Modul Kasir
**Fokus:** alur transaksi harian, dari buat pesanan sampai cetak struk. Ini modul
yang paling sering dipakai staf, prioritaskan UX yang cepat/simpel.

**File tanggung jawab:** seluruh isi folder `app/kasir/`
- `dashboard.tsx`, `pesanan.tsx`, `pembayaran.tsx`, `cetak_struk.tsx`, `profil.tsx`

---

## 5. Person E — Modul Dapur (Kitchen)
**Fokus:** antrian pesanan real-time untuk dapur — koordinasi erat dengan Person C
(karena `admin/dapur.tsx` menampilkan data yang sama, sepakati dulu struktur datanya).

**File tanggung jawab:** seluruh isi folder `app/kitchen/`
- `dashboard.tsx`, `daftar_pesanan.tsx`, `proses_pesanan.tsx`, `selesai.tsx`

---

## Urutan Kerja yang Disarankan

1. **Minggu 1** — Person A selesaikan auth, layout, komponen shared, dan setup
   Firebase lebih dulu. Yang lain bisa mulai UI dari data dummy (seperti contoh
   yang sudah dibuat) sambil menunggu.
2. **Minggu 2–3** — Person B, C, D, E kerja paralel di folder masing-masing,
   sambungkan ke Firestore begitu skema data disepakati bersama.
3. **Minggu 4** — Integrasi: pastikan data pesanan yang dibuat Kasir (Person D)
   muncul otomatis di Dapur (Person E) dan di Admin (Person C).

---

## 🔀 Alur Kerja GitHub

### Branching
```
main                    -> versi stabil, hanya di-merge lewat Pull Request
├─ feature/auth-shared   -> Person A
├─ feature/admin-master  -> Person B
├─ feature/admin-laporan -> Person C
├─ feature/kasir         -> Person D
└─ feature/kitchen       -> Person E
```

### Langkah kerja harian
```bash
git checkout main
git pull origin main
git checkout -b feature/kasir        # sekali di awal, lalu reuse branch yang sama
# ...kerjakan file di folder masing-masing...
git add .
git commit -m "feat(kasir): tambah halaman pembayaran"
git push origin feature/kasir
```
Lalu buka **Pull Request** ke `main` di GitHub, minta 1 orang lain review sebelum merge.

### Aturan supaya tidak bentrok
- **Jangan edit file di folder orang lain** tanpa koordinasi dulu di grup.
- Kalau butuh ubah `constants/theme.ts` atau `components/`, diskusikan dulu —
  file ini dipakai semua orang, perubahan di sini berdampak ke semua screen.
- `git pull origin main` **setiap pagi sebelum mulai kerja**, supaya branch tidak
  ketinggalan jauh dan merge conflict-nya kecil.
- Commit kecil & sering, dengan pesan jelas (format: `feat(scope): deskripsi`,
  `fix(scope): deskripsi`).
- Buat 1 file `TODO.md` di root sebagai papan tugas manual kalau belum mau pakai
  GitHub Projects/Trello.

### Opsional: GitHub Projects (Kanban)
Buat board dengan kolom **To Do / In Progress / Review / Done**, satu kartu per
screen (24 screen = 24 kartu awal), assign ke masing-masing PIC di atas.
