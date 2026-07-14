# Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

## Jobdesk

A : Auth (login/register/logout), layout, komponen shared (navbar/footer), setup Firebase
B : Admin: kategori menu, menu, meja, pelanggan, pengaturan
C : Admin: dashboard, pesanan, dapur, pembayaran, semua laporan
D : Seluruh modul kasir
E : Seluruh modul dapur/kitchen

## Struktur Folder

app/
\_layout.tsx -> root navigator
index.tsx -> welcome/splash
login.tsx / register.tsx / lupa_password.tsx / logout.tsx
admin/ -> 13 screen khusus admin
kasir/ -> 5 screen khusus kasir
kitchen/ -> 4 screen khusus dapur
components/ -> komponen shared (Header, BottomNav, UI.tsx)
constants/theme.ts -> warna, spacing, font — SUMBER KEBENARAN tampilan
config/firebase.ts -> koneksi backend (isi kredensial di .env)

## Konvensi Penting

- **Jangan hardcode warna/ukuran baru.** Selalu import dari `constants/theme.ts`
  supaya semua screen tetap konsisten walau dikerjakan orang berbeda.
- Komponen di `components/UI.tsx` (`Card`, `Button`, `Chip`, `Input`, `StatCard`,
  `EmptyState`) wajib dipakai ulang, jangan bikin versi sendiri di tiap screen.
- Data di semua screen saat ini masih **dummy/statis** — tugas berikutnya
  setelah tampilan disepakati adalah menyambungkan ke Firestore
  (lihat koleksi yang disarankan di `config/firebase.ts`).

## Setup Firebase

1. Copy `.env.example` menjadi `.env`.
2. Isi dengan config dari Firebase Console project kalian.
3. `.env` sudah masuk `.gitignore` — jangan commit kredensial asli.
