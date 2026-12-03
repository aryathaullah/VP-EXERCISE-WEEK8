/**
 * Dokumen OpenAPI 3.1 untuk Swagger UI (http://localhost:3000/docs).
 * Request body memakai schema Zod yang sama dengan validasi, jadi dokumentasi
 * selalu sinkron dengan aturan validasi yang sebenarnya.
 */
import { z } from 'zod';
import { createDocument } from 'zod-openapi';
import { EnrollKelasSchema } from '../validations/kelas.validation';
import { CreateMahasiswaSchema, UpdateMahasiswaSchema } from '../validations/mahasiswa.validation';
import { CreateMataKuliahSchema, UpdateMataKuliahSchema } from '../validations/matakuliah.validation';

// ---------- Schema response (khusus dokumentasi) ----------
const MahasiswaDoc = z
  .object({
    id: z.number().int().meta({ example: 1 }),
    nama: z.string().meta({ example: 'Budi Santoso' }),
    nim: z.string().meta({ example: '0706012410001' }),
  })
  .meta({ id: 'Mahasiswa' });

const MataKuliahDoc = z
  .object({
    id: z.number().int().meta({ example: 1 }),
    nama: z.string().meta({ example: 'Pemrograman Mobile' }),
    kode: z.string().meta({ example: 'IF301' }),
    namaDosen: z.string().meta({ example: 'Dr. Hendra Wijaya' }),
    imageUrl: z.string().meta({ example: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Android_robot.svg' }),
  })
  .meta({ id: 'MataKuliah' });

const MataKuliahWithMahasiswaDoc = MataKuliahDoc.extend({
  jumlahMahasiswa: z.number().int().meta({ example: 3 }),
  mahasiswa: z.array(MahasiswaDoc),
}).meta({ id: 'MataKuliahWithMahasiswa' });

const KelasDoc = z
  .object({
    id: z.number().int().meta({ example: 13 }),
    tanggalKelas: z.string().meta({ example: '2026-12-21' }),
    jamKelas: z.string().meta({ example: '08:00' }),
    mahasiswa: MahasiswaDoc,
    matakuliah: z.object({
      id: z.number().int().meta({ example: 1 }),
      kode: z.string().meta({ example: 'IF301' }),
      nama: z.string().meta({ example: 'Pemrograman Mobile' }),
    }),
  })
  .meta({ id: 'Kelas' });

const PesertaJadwalDoc = MahasiswaDoc.extend({
  kelasId: z.number().int().meta({ example: 1 }),
}).meta({ id: 'PesertaJadwal' });

const JadwalMataKuliahDoc = z
  .object({
    matakuliah: MataKuliahDoc,
    totalPertemuan: z.number().int().meta({ example: 2 }),
    jadwal: z.array(
      z.object({
        tanggalKelas: z.string().meta({ example: '2026-12-07' }),
        jamKelas: z.string().meta({ example: '08:00' }),
        jumlahPeserta: z.number().int().meta({ example: 3 }),
        peserta: z.array(PesertaJadwalDoc),
      }),
    ),
  })
  .meta({ id: 'JadwalMataKuliah' });

const ErrorDoc = z
  .object({
    message: z.string().meta({ example: 'Validasi gagal' }),
    errors: z
      .array(z.object({ field: z.string(), message: z.string() }))
      .optional(),
  })
  .meta({ id: 'ErrorResponse' });

// ---------- Helper ----------
function ok(description: string, data: z.ZodType) {
  return {
    description,
    content: { 'application/json': { schema: z.object({ message: z.string(), data }) } },
  };
}

function fail(description: string) {
  return { description, content: { 'application/json': { schema: ErrorDoc } } };
}

function jsonBody(schema: z.ZodType) {
  return { required: true, content: { 'application/json': { schema } } };
}

function idParam(description: string) {
  return z.number().int().positive().meta({ description, example: 1 });
}

const mahasiswaPath = z.object({ id: idParam('ID mahasiswa') });
const mataKuliahPath = z.object({ id: idParam('ID mata kuliah') });

// PUT dan PATCH memakai aturan yang sama (update sebagian / seluruh field)
const updateMahasiswaOperation = {
  tags: ['Mahasiswa'],
  summary: 'Update mahasiswa berdasarkan ID',
  requestParams: { path: mahasiswaPath },
  requestBody: jsonBody(UpdateMahasiswaSchema),
  responses: {
    200: ok('Mahasiswa berhasil diperbarui', MahasiswaDoc),
    400: fail('Input tidak valid'),
    404: fail('Mahasiswa tidak ditemukan'),
    409: fail('NIM sudah digunakan'),
  },
};

const updateMataKuliahOperation = {
  tags: ['Mata Kuliah'],
  summary: 'Update mata kuliah berdasarkan ID',
  requestParams: { path: mataKuliahPath },
  requestBody: jsonBody(UpdateMataKuliahSchema),
  responses: {
    200: ok('Mata kuliah berhasil diperbarui', MataKuliahDoc),
    400: fail('Input tidak valid'),
    404: fail('Mata kuliah tidak ditemukan'),
    409: fail('Kode mata kuliah sudah digunakan'),
  },
};

export const openApiDocument = createDocument({
  openapi: '3.1.0',
  info: {
    title: 'Akademik API',
    version: '1.0.0',
    description:
      'REST API untuk mengelola Mata Kuliah dan Mahasiswa. Relasi many-to-many disimpan di pivot tabel Kelas (tanggal & jam kelas).',
  },
  servers: [{ url: 'http://localhost:3000' }],
  tags: [{ name: 'Mahasiswa' }, { name: 'Mata Kuliah' }],
  paths: {
    '/api/mahasiswa': {
      post: {
        tags: ['Mahasiswa'],
        summary: 'Create mahasiswa',
        requestBody: jsonBody(CreateMahasiswaSchema),
        responses: {
          201: ok('Mahasiswa berhasil ditambahkan', MahasiswaDoc),
          400: fail('Input tidak valid'),
          409: fail('NIM sudah digunakan'),
        },
      },
      get: {
        tags: ['Mahasiswa'],
        summary: 'Tampilkan semua mahasiswa',
        responses: {
          200: ok('Daftar mahasiswa', z.array(MahasiswaDoc)),
        },
      },
    },
    '/api/mahasiswa/{id}': {
      put: updateMahasiswaOperation,
      patch: updateMahasiswaOperation,
      delete: {
        tags: ['Mahasiswa'],
        summary: 'Hapus mahasiswa berdasarkan ID',
        requestParams: { path: mahasiswaPath },
        responses: {
          200: ok('Mahasiswa berhasil dihapus (data yang dihapus dikembalikan)', MahasiswaDoc),
          400: fail('ID tidak valid'),
          404: fail('Mahasiswa tidak ditemukan'),
        },
      },
    },
    '/api/mahasiswa/{mahasiswaId}/matakuliah/{matakuliahId}': {
      post: {
        tags: ['Mahasiswa'],
        summary: 'Tambahkan mahasiswa ke mata kuliah beserta tanggal & jam kelas',
        requestParams: {
          path: z.object({
            mahasiswaId: idParam('ID mahasiswa'),
            matakuliahId: idParam('ID mata kuliah'),
          }),
        },
        requestBody: jsonBody(EnrollKelasSchema),
        responses: {
          201: ok('Mahasiswa berhasil ditambahkan ke mata kuliah', KelasDoc),
          400: fail('Input tidak valid'),
          404: fail('Mahasiswa atau mata kuliah tidak ditemukan'),
          409: fail('Mahasiswa sudah terdaftar pada jadwal yang sama'),
        },
      },
    },
    '/api/matakuliah': {
      post: {
        tags: ['Mata Kuliah'],
        summary: 'Create mata kuliah',
        requestBody: jsonBody(CreateMataKuliahSchema),
        responses: {
          201: ok('Mata kuliah berhasil ditambahkan', MataKuliahDoc),
          400: fail('Input tidak valid'),
          409: fail('Kode mata kuliah sudah digunakan'),
        },
      },
      get: {
        tags: ['Mata Kuliah'],
        summary: 'Tampilkan semua mata kuliah beserta mahasiswanya (tiap mahasiswa hanya sekali)',
        responses: {
          200: ok('Daftar mata kuliah beserta mahasiswa', z.array(MataKuliahWithMahasiswaDoc)),
        },
      },
    },
    '/api/matakuliah/{id}': {
      put: updateMataKuliahOperation,
      patch: updateMataKuliahOperation,
      delete: {
        tags: ['Mata Kuliah'],
        summary: 'Hapus mata kuliah berdasarkan ID',
        requestParams: { path: mataKuliahPath },
        responses: {
          200: ok('Mata kuliah berhasil dihapus (data yang dihapus dikembalikan)', MataKuliahDoc),
          400: fail('ID tidak valid'),
          404: fail('Mata kuliah tidak ditemukan'),
        },
      },
    },
    '/api/matakuliah/{id}/jadwal': {
      get: {
        tags: ['Mata Kuliah'],
        summary: 'Tampilkan semua jadwal kelas (tanggal & jam) berdasarkan ID mata kuliah',
        requestParams: { path: mataKuliahPath },
        responses: {
          200: ok('Jadwal kelas mata kuliah', JadwalMataKuliahDoc),
          400: fail('ID tidak valid'),
          404: fail('Mata kuliah tidak ditemukan'),
        },
      },
    },
  },
});
