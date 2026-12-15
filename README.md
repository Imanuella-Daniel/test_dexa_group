# Sistem Absensi WFH & Monitoring Karyawan

Aplikasi **Microservices** untuk pencatatan kehadiran _Work From Home_ (WFH) karyawan berbasis bukti foto serta dashboard monitoring dan manajemen karyawan oleh Admin HRD.

## Tech Stack

- **Backend:** Node.js, TypeScript, NestJS (`Microservices`, `TypeORM`, `JWT`, `Passport`, `Throttler`, `ServeStatic`), `bcrypt`, Multer
- **Database:** MySQL (_database-per-service_: `db_auth`, `db_employee`, `db_attendance`)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React ([Repo Terpisah](https://github.com/Imanuella-Daniel/frontend_dexa_group))

---

## Arsitektur Microservices

- **API Gateway (`HTTP :3001`):** Pintu masuk request frontend, validasi JWT & peran (`ADMIN_HRD` / `KARYAWAN`), _rate limit_ login (`3 percobaan/menit`), unggah foto (`Multer` + `/uploads`), dan penerus pesan TCP (`ClientProxy`).
- **Auth Service (`TCP :3004` — `db_auth`):** Autentikasi login, _hashing_ `bcrypt`, penerbitan JWT, dan manajemen akun pada tabel `pengguna`.
- **Karyawan Service (`TCP :3002` — `db_employee`):** CRUD data master pada tabel `karyawan`, auto-generate NIP (`EMP-xxx`), _soft-delete_ (`status_aktif = false`), serta sinkronisasi akun ke `Auth Service`.
- **Absensi Service (`TCP :3003` — `db_attendance`):** Pencatatan _Clock-In_, _Clock-Out_, riwayat absensi, dan monitoring HRD pada tabel `absensi` dengan _snapshot_ data dari `Karyawan Service`. Absen s.d. **`09:00`** (`09:00:00–09:00:59`) tercatat **`TEPAT_WAKTU`**, mulai **`09:01`** tercatat **`TERLAMBAT`**.

## Instalasi & Menjalankan Aplikasi

**Prasyarat:** Node.js `v20.19+` / `v22.12+` dan MySQL Server aktif.

### 1. Buat Database MySQL

```sql
CREATE DATABASE db_auth;
CREATE DATABASE db_employee;
CREATE DATABASE db_attendance;
```

### 2. Jalankan Backend (`test_dexa_group`)

```bash
cd test_dexa_group
npm install
cp .env.example .env
# Sesuaikan konfigurasi DB, port TCP, CORS_ORIGIN, dan JWT_SECRET di .env
npm run start:dev
```

### 3. Jalankan Frontend

```bash
git clone ([Repo Terpisah](https://github.com/Imanuella-Daniel/frontend_dexa_group))
cd frontend_dexa_group
npm install
npm run dev
```

Akses aplikasi di **`http://localhost:5173`**.

---

## Akun Demo

| Peran         | Email                | Password      | Hak Akses                                                        |
| :------------ | :------------------- | :------------ | :--------------------------------------------------------------- |
| **Admin HRD** | `hrd@dexagroup.com`  | `password123` | Monitoring WFH (_view-only_, filter, lihat foto) & CRUD karyawan |
| **Karyawan**  | `budi@dexagroup.com` | `password123` | _Clock-In_ (unggah foto), _Clock-Out_, & riwayat absensi pribadi |

---

## Daftar Endpoint Utama (`http://localhost:3001`)

### Autentikasi

| Method | Endpoint              | Akses           | Keterangan                                               |
| :----- | :-------------------- | :-------------- | :------------------------------------------------------- |
| `POST` | `/autentikasi/login`  | Publik          | Login dan dapatkan JWT _(rate limit: 3 percobaan/menit)_ |
| `GET`  | `/autentikasi/profil` | `Authenticated` | Profil payload user aktif (`id`, `id_karyawan`, `peran`) |

### Manajemen Karyawan

| Method   | Endpoint        | Akses                 | Keterangan                                            |
| :------- | :-------------- | :-------------------- | :---------------------------------------------------- |
| `GET`    | `/karyawan`     | `ADMIN_HRD`           | Daftar seluruh karyawan beserta info akun             |
| `GET`    | `/karyawan/:id` | `ADMIN_HRD` / Pemilik | Detail karyawan berdasarkan ID                        |
| `POST`   | `/karyawan`     | `ADMIN_HRD`           | Tambah karyawan & akun login (NIP otomatis `EMP-xxx`) |
| `PATCH`  | `/karyawan/:id` | `ADMIN_HRD`           | Ubah data karyawan, akun, peran, atau status aktif    |
| `DELETE` | `/karyawan/:id` | `ADMIN_HRD`           | Nonaktifkan karyawan & akun (_soft-delete_)           |

### Absensi & Monitoring WFH

| Method  | Endpoint                | Akses           | Keterangan                                                |
| :------ | :---------------------- | :-------------- | :-------------------------------------------------------- |
| `POST`  | `/absensi/clock-in`     | `Authenticated` | Absen masuk + unggah `foto` (JPG/JPEG/PNG, maks. 5 MB)    |
| `PATCH` | `/absensi/clock-out`    | `Authenticated` | Absen pulang hari berjalan                                |
| `GET`   | `/absensi/riwayat-saya` | `Authenticated` | Riwayat absensi pribadi                                   |
| `GET`   | `/absensi/monitoring`   | `ADMIN_HRD`     | Monitoring absensi (`?tanggal=YYYY-MM-DD&departemen=...`) |

---

## Ringkasan Pengujian (UAT)

| Kode       | Skenario Uji                                                                    | Hasil |
| :--------- | :------------------------------------------------------------------------------ | :---- |
| **UAT-01** | Login valid Karyawan & Admin HRD                                                | Lulus |
| **UAT-02** | Penolakan password salah & _rate limit_ (`3 percobaan/menit`)                   | Lulus |
| **UAT-03** | Proteksi rute `/admin/*` dari akun `KARYAWAN`                                   | Lulus |
| **UAT-04** | Validasi _Clock-In_ (wajib foto JPG/JPEG/PNG maks. 5 MB) & pencatatan jam masuk | Lulus |
| **UAT-05** | Pencatatan _Clock-Out_ & penonaktifan tombol absen setelah sesi selesai         | Lulus |
| **UAT-06** | Monitoring HRD (_view-only_, filter tanggal & departemen, pratinjau foto)       | Lulus |
| **UAT-07** | CRUD Karyawan (auto-NIP, validasi email unik, _soft-delete_ & aktivasi ulang)   | Lulus |
