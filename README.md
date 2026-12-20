# FinancePro Owner Dashboard

Aplikasi dashboard keuangan berbasis React + Vite + Supabase.

## Fitur
- Login email/password Supabase Auth
- Dashboard ringkasan pemasukan, pengeluaran, saldo bank
- Grafik batang pemasukan vs pengeluaran
- Form transaksi dan kategori
- Rekening bank
- Transfer antar rekening melalui fungsi database atomik
- Tema gelap/terang

## 1. Buat project Supabase
1. Buka https://supabase.com dan buat akun/project baru.
2. Simpan database password di password manager (tidak perlu dikirim ke siapa pun).
3. Buka SQL Editor, pilih New query, tempel seluruh isi `supabase/schema.sql`, lalu Run.
4. Buka Project Settings > API. Salin Project URL dan anon/publishable key.

## 2. Buat akun Owner
1. Buka Authentication > Providers > Email, aktifkan Email.
2. Untuk awal, daftar melalui halaman website (Sign up). Jika verifikasi email aktif, klik link verifikasi.
3. Trigger database otomatis membuat profil pertama dengan role owner.
4. Catatan: signup publik sebaiknya dimatikan setelah akun owner dibuat. Untuk menambah user produksi, gunakan Supabase Admin API/server-side invitation yang belum disediakan pada UI prototype ini.

## 3. Jalankan lokal
```bash
npm install
cp .env.example .env
```
Isi `.env`:
```
VITE_SUPABASE_URL=https://PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```
Lalu:
```bash
npm run dev
```

## 4. Deploy ke Vercel
1. Upload folder proyek ini ke repository GitHub baru.
2. Login https://vercel.com menggunakan GitHub.
3. Add New > Project, pilih repository.
4. Framework preset: Vite. Build command `npm run build`, output directory `dist`.
5. Pada Environment Variables tambahkan:
   - `VITE_SUPABASE_URL` = Project URL Supabase
   - `VITE_SUPABASE_ANON_KEY` = anon/publishable key
6. Klik Deploy. Vercel akan memberikan alamat `*.vercel.app`.

## Penting sebelum dipakai untuk keuangan riil
Paket ini adalah fondasi deployable, bukan audit keamanan/akuntansi final. Terapkan review keamanan independen sebelum data sensitif dimasukkan. Saat ini RLS mengisolasi data per akun; manajemen peran multi-user/akses satu perusahaan bersama perlu dikembangkan dengan model organisasi dan kebijakan RLS berbasis membership. Form tambah user di UI belum melakukan undangan Auth. Edit/hapus transaksi dan audit log juga belum tersedia. Jangan memasukkan data bank rahasia atau saldo riil sebelum pengujian dan hardening.
