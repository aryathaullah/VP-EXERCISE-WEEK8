# Akademik API — Week 8

REST API sederhana menggunakan **Express.js + TypeScript + Prisma (PostgreSQL)** untuk mengelola data
**Mata Kuliah** dan **Mahasiswa**. Keduanya berelasi **many-to-many** melalui pivot tabel **Kelas**
yang menyimpan tanggal dan jam kelas.

## Tech Stack

| Bagian          | Teknologi                                   |
| --------------- | ------------------------------------------- |
| Runtime         | Node.js + TypeScript (`tsx` untuk dev)      |
| Web framework   | Express.js 4                                |
| ORM & migrasi   | Prisma 6                                    |
| Database        | PostgreSQL (database `akademik`)            |
| Validasi        | Zod 4                                       |
| Dokumentasi API | Swagger UI (`swagger-ui-express` + `zod-openapi`) |
| Testing manual  | Postman (koleksi ada di folder `postman/`)  |

## Struktur Folder

```
AkademikApi-Week8/
├── prisma/
│   ├── schema.prisma          # definisi tabel matakuliah, mahasiswa, kelas
│   ├── migrations/            # SQL migrasi (CREATE TABLE + FOREIGN KEY)
│   └── seed.ts                # dummy data
├── postman/
│   └── AkademikAPI.postman_collection.json
└── src/
    ├── server.ts              # entry point (listen port + graceful shutdown)
    ├── app.ts                 # konfigurasi Express: middleware, route, swagger
    ├── config/database.ts     # instance PrismaClient
    ├── routes/                # definisi URL -> controller
    ├── controllers/           # validasi input, panggil service, kirim response
    ├── services/              # business logic + query Prisma
    ├── validations/           # schema Zod untuk body & parameter
    ├── models/                # tipe request/response + fungsi mapper
    ├── middleware/            # error handler, 404 handler, logger
    ├── errors/                # class ResponseError
    ├── utils/                 # helper tanggal & jam
    └── docs/openapi.ts        # dokumen OpenAPI untuk Swagger
```

Alur sebuah request: `routes` → `controllers` (validasi Zod) → `services` (logic & database) →
`models` (bentuk response) → JSON. Jika terjadi error, controller memanggil `next(error)` dan
`middleware/error.middleware.ts` mengubahnya menjadi response JSON dengan status code yang sesuai.

## Desain Database

```mermaid
erDiagram
    MATAKULIAH ||--o{ KELAS : "punya jadwal"
    MAHASISWA  ||--o{ KELAS : "mengikuti"

    MATAKULIAH {
        int     id PK
        varchar nama
        varchar kode UK
        varchar nama_dosen
        text    image_url
    }
    MAHASISWA {
        int     id PK
        varchar nama
        varchar nim UK
    }
    KELAS {
        int  id PK
        int  matakuliah_id FK
        int  mahasiswa_id FK
        date tanggalKelas
        time jamKelas
    }
```

- `kelas.matakuliah_id` → `matakuliah.id` dan `kelas.mahasiswa_id` → `mahasiswa.id` adalah **foreign key**
  dengan `ON DELETE CASCADE`. Jika mahasiswa / mata kuliah dihapus, jadwal kelasnya ikut terhapus.
- Kombinasi (`matakuliah_id`, `mahasiswa_id`, `tanggalKelas`, `jamKelas`) bersifat **unik**, jadi mahasiswa
  tidak bisa didaftarkan dua kali pada jadwal yang sama.
- `tanggalKelas` memakai tipe `DATE` dan `jamKelas` memakai tipe `TIME`.

## Cara Menjalankan

**Prasyarat:** Node.js 20+, pnpm, dan PostgreSQL yang sedang berjalan.

1. Install dependency

   ```bash
   pnpm install
   ```

2. Salin `.env.example` menjadi `.env`, lalu isi username & password PostgreSQL

   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD_KAMU@localhost:5432/akademik?schema=public"
   PORT=3000
   ```

3. Buat database `akademik` beserta tabelnya (Prisma otomatis membuat database jika belum ada)

   ```bash
   pnpm prisma:migrate
   ```

   > Jika database `akademik` sudah dipakai proyek lain dan Prisma meminta reset, gunakan nama
   > database lain di `.env` atau jalankan `pnpm prisma migrate reset` (menghapus isi database tersebut).

4. Isi dummy data

   ```bash
   pnpm prisma:seed
   ```

5. Jalankan server

   ```bash
   pnpm dev
   ```

   - API: `http://localhost:3000/api`
   - Swagger UI: `http://localhost:3000/docs`

Script lain: `pnpm build` (compile ke `dist/`), `pnpm start` (menjalankan hasil build),
`pnpm typecheck`, `pnpm prisma:studio` (melihat isi tabel lewat browser).

## Dummy Data (`prisma/seed.ts`)

| Mata Kuliah                 | Dosen               | Mahasiswa                                  | Jadwal                      |
| --------------------------- | ------------------- | ------------------------------------------ | --------------------------- |
| IF301 – Pemrograman Mobile  | Dr. Hendra Wijaya   | Budi Santoso, Citra Lestari, **Fajar Nugroho** | 2026-12-07 & 2026-12-14, 08:00 |
| IF302 – Basis Data          | Sari Kusuma, M.Kom. | Dimas Pratama, Eka Wulandari, **Fajar Nugroho** | 2026-12-08 & 2026-12-15, 13:00 |

- 2 mata kuliah, masing-masing punya 2 mahasiswa.
- Di luar 4 mahasiswa tersebut ada 1 mahasiswa tambahan (**Fajar Nugroho**) yang mengikuti **kedua** mata kuliah.
- Tiap mata kuliah punya 2 pertemuan, jadi tabel `kelas` berisi 12 baris. Hal ini sengaja dibuat untuk
  membuktikan bahwa `GET /api/matakuliah` tetap menampilkan setiap mahasiswa **hanya satu kali**.

## Daftar Endpoint

Base URL: `http://localhost:3000/api`

### Mahasiswa

| No | Method        | Endpoint                                          | Keterangan                                              |
| -- | ------------- | ------------------------------------------------- | ------------------------------------------------------- |
| 1  | `POST`        | `/mahasiswa`                                      | Create mahasiswa                                        |
| 2  | `GET`         | `/mahasiswa`                                      | Menampilkan semua mahasiswa                             |
| 3  | `PUT`/`PATCH` | `/mahasiswa/:id`                                  | Update mahasiswa berdasarkan ID                         |
| 4  | `DELETE`      | `/mahasiswa/:id`                                  | Hapus mahasiswa berdasarkan ID                          |
| 5  | `POST`        | `/mahasiswa/:mahasiswaId/matakuliah/:matakuliahId` | Tambahkan mahasiswa ke mata kuliah + tanggal & jam kelas |

### Mata Kuliah

| No | Method        | Endpoint                  | Keterangan                                                        |
| -- | ------------- | ------------------------- | ----------------------------------------------------------------- |
| 1  | `POST`        | `/matakuliah`             | Create mata kuliah                                                |
| 2  | `GET`         | `/matakuliah`             | Semua mata kuliah + mahasiswanya (tiap mahasiswa hanya sekali)    |
| 3  | `GET`         | `/matakuliah/:id/jadwal`  | Semua jadwal kelas (tanggal & jam) berdasarkan ID mata kuliah     |
| 4  | `PUT`/`PATCH` | `/matakuliah/:id`         | Update mata kuliah berdasarkan ID                                 |
| 5  | `DELETE`      | `/matakuliah/:id`         | Hapus mata kuliah berdasarkan ID                                  |

`PUT` dan `PATCH` sama-sama menerima sebagian field (minimal satu field), jadi bebas dipakai salah satunya.

## Contoh Request & Response

Semua response sukses berbentuk `{ "message": string, "data": ... }`.

**Create mahasiswa** — `POST /api/mahasiswa`

```json
{ "nama": "Gita Permata", "nim": "0706012410006" }
```

```json
{
  "message": "Mahasiswa berhasil ditambahkan",
  "data": { "id": 6, "nama": "Gita Permata", "nim": "0706012410006" }
}
```

**Tambah mahasiswa ke mata kuliah** — `POST /api/mahasiswa/6/matakuliah/1`

```json
{ "tanggalKelas": "2026-12-21", "jamKelas": "08:00" }
```

```json
{
  "message": "Mahasiswa berhasil ditambahkan ke mata kuliah",
  "data": {
    "id": 13,
    "tanggalKelas": "2026-12-21",
    "jamKelas": "08:00",
    "mahasiswa": { "id": 6, "nama": "Gita Permata", "nim": "0706012410006" },
    "matakuliah": { "id": 1, "kode": "IF301", "nama": "Pemrograman Mobile" }
  }
}
```

**Semua mata kuliah + mahasiswa** — `GET /api/matakuliah`

```json
{
  "message": "Berhasil mengambil data mata kuliah",
  "data": [
    {
      "id": 1,
      "nama": "Pemrograman Mobile",
      "kode": "IF301",
      "namaDosen": "Dr. Hendra Wijaya",
      "imageUrl": "https://upload.wikimedia.org/wikipedia/commons/d/d7/Android_robot.svg",
      "jumlahMahasiswa": 3,
      "mahasiswa": [
        { "id": 1, "nama": "Budi Santoso", "nim": "0706012410001" },
        { "id": 2, "nama": "Citra Lestari", "nim": "0706012410002" },
        { "id": 5, "nama": "Fajar Nugroho", "nim": "0706012410005" }
      ]
    }
  ]
}
```

**Jadwal kelas sebuah mata kuliah** — `GET /api/matakuliah/1/jadwal`

Jadwal dikelompokkan per pertemuan (tanggal + jam) beserta peserta di pertemuan tersebut.

```json
{
  "message": "Berhasil mengambil jadwal kelas",
  "data": {
    "matakuliah": { "id": 1, "nama": "Pemrograman Mobile", "kode": "IF301", "namaDosen": "Dr. Hendra Wijaya", "imageUrl": "..." },
    "totalPertemuan": 2,
    "jadwal": [
      {
        "tanggalKelas": "2026-12-07",
        "jamKelas": "08:00",
        "jumlahPeserta": 3,
        "peserta": [
          { "kelasId": 1, "id": 1, "nama": "Budi Santoso", "nim": "0706012410001" },
          { "kelasId": 2, "id": 2, "nama": "Citra Lestari", "nim": "0706012410002" },
          { "kelasId": 3, "id": 5, "nama": "Fajar Nugroho", "nim": "0706012410005" }
        ]
      },
      { "tanggalKelas": "2026-12-14", "jamKelas": "08:00", "jumlahPeserta": 3, "peserta": ["..."] }
    ]
  }
}
```

## Format Error

| Status | Kapan terjadi                                                         |
| ------ | --------------------------------------------------------------------- |
| `400`  | Body / parameter tidak valid, field asing dikirim, atau JSON rusak    |
| `404`  | Data (mahasiswa / mata kuliah) atau route tidak ditemukan             |
| `409`  | NIM / kode mata kuliah sudah dipakai, atau jadwal kelas duplikat      |
| `503`  | Database tidak dapat diakses (cek `DATABASE_URL`)                     |

Contoh response validasi gagal:

```json
{
  "message": "Validasi gagal",
  "errors": [
    { "field": "nim", "message": "nim harus berupa 5-20 digit angka" },
    { "field": "jamKelas", "message": "jamKelas wajib diisi dengan format HH:mm (contoh 08:00)" }
  ]
}
```

## Testing dengan Postman

1. Buka Postman → **Import** → pilih `postman/AkademikAPI.postman_collection.json`.
2. Pastikan server berjalan dan dummy data sudah di-seed.
3. Jalankan request dari atas ke bawah (atau klik **Run collection**). Request *Create* otomatis menyimpan
   id baru ke variable `mahasiswaId` / `matakuliahId`, sehingga request Update/Delete langsung memakai data
   yang baru dibuat. Setiap request sudah dilengkapi test sederhana (status code, dan pengecekan bahwa
   mahasiswa tidak tampil dobel).
