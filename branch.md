# 🤝 CONTRIBUTING — Panduan Kolaborasi Tim

Dokumen ini wajib dibaca semua anggota tim sebelum mulai coding. Tujuannya
supaya kerja paralel 5 orang tetap rapi dan `main` selalu dalam kondisi stabil.

---

## 1. Struktur Branch

```
main                     <- branch utama, HARUS selalu bisa jalan/stabil
├─ feature/auth-shared   <- Person A
├─ feature/admin-master  <- Person B
├─ feature/admin-laporan <- Person C
├─ feature/kasir         <- Person D
└─ feature/kitchen       <- Person E
```

**Aturan emas:** tidak ada seorang pun push langsung ke `main`. Semua
perubahan masuk lewat **Pull Request (PR)** dan minimal 1 orang review
sebelum di-merge.

---

## 2. Setup Awal (dilakukan 1x oleh pemegang repo)

```bash
git init
git remote add origin https://github.com/USERNAME/restoran-app.git
git add .
git commit -m "chore: initial project scaffold"
git branch -M main
git push -u origin main
```

Lalu di GitHub, aktifkan branch protection untuk `main`:
**Settings → Branches → Add rule** untuk branch `main`:

- ✅ Require a pull request before merging
- ✅ Require approvals (minimal 1)

Setelah repo dibuat, tambahkan 4 anggota lain sebagai **Collaborator**:
**Settings → Collaborators → Add people**.

---

## 3. Alur Kerja Harian (untuk semua anggota)

### Sekali di awal — buat branch sendiri

```bash
git clone https://github.com/USERNAME/restoran-app.git
cd restoran-app
git checkout -b feature/kasir        # ganti sesuai jobdesk masing-masing
```

### Setiap mau mulai kerja (WAJIB tiap hari)

```bash
git checkout main
git pull origin main                 # ambil update terbaru
git checkout feature/kasir
git merge main                       # sinkronkan branch sendiri dengan main
```

### Setelah selesai satu bagian kecil

```bash
git add .
git commit -m "feat(kasir): tambah logic pembayaran QRIS"
git push origin feature/kasir
```

### Mengajukan Pull Request

1. Buka repo di GitHub → akan muncul tombol **Compare & pull request**
2. Pastikan arahnya: `feature/kasir` → `main`
3. Isi judul & deskripsi singkat apa yang diubah
4. Tag salah satu teman untuk review
5. Setelah di-approve → **Merge pull request**
6. Branch boleh dihapus setelah merge (opsional), nanti buat baru lagi dari `main` untuk tugas berikutnya

---

## 4. Format Commit Message

```
feat(scope): deskripsi singkat     -> fitur baru
fix(scope): deskripsi singkat      -> perbaikan bug
style(scope): deskripsi singkat    -> ubah tampilan saja, tanpa logic
refactor(scope): deskripsi singkat -> rapikan kode tanpa ubah perilaku
docs(scope): deskripsi singkat     -> update dokumentasi
```

`scope` diisi nama modul, contoh: `kasir`, `admin`, `kitchen`, `auth`.

Contoh: `feat(kitchen): tambah checklist proses pesanan`

---

## 5. Aturan Supaya Tidak Bentrok (Merge Conflict)

- **Jangan edit file di folder tanggung jawab orang lain** tanpa koordinasi
  di grup dulu.
- Kalau butuh ubah file bersama (`constants/theme.ts`, `components/Header.tsx`,
  `components/BottomNav.tsx`, `components/UI.tsx`) — diskusikan dulu di grup,
  karena perubahan di sini berdampak ke tampilan semua orang.
- `git pull origin main` **setiap pagi sebelum mulai kerja**, jangan biarkan
  branch sendiri ketinggalan jauh dari `main`.
- Commit kecil dan sering, jangan menumpuk perubahan besar lalu commit sekali
  di akhir — lebih susah di-review dan lebih rawan conflict.
- Kalau tetap terjadi conflict saat `git merge main`, Git akan menandai baris
  yang bentrok dengan `<<<<<<<` `=======` `>>>>>>>` — selesaikan manual,
  lalu `git add .` dan `git commit` untuk menutup proses merge.

---

## 6. Checklist Sebelum Membuat Pull Request

- [ ] Kode sudah dites jalan di Expo Go (tidak error merah)
- [ ] Tidak ada `console.log` sisa debugging
- [ ] Sudah `git pull origin main` dan tidak ada conflict
- [ ] Pesan commit jelas dan sesuai format di atas
- [ ] Hanya mengubah file yang relevan dengan jobdesk sendiri

---

## 7. Pembagian Tugas

Lihat detail lengkap di **[TASK_DIVISION.md](./TASK_DIVISION.md)**.
