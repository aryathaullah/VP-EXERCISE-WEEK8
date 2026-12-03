import { MataKuliah } from '@prisma/client';
import { prisma } from '../config/database';
import { ResponseError } from '../errors/response.error';
import {
  CreateMataKuliahRequest,
  JadwalMataKuliahResponse,
  MataKuliahResponse,
  MataKuliahWithMahasiswaResponse,
  UpdateMataKuliahRequest,
  toJadwalMataKuliahResponse,
  toMataKuliahResponse,
  toMataKuliahWithMahasiswaResponse,
} from '../models/matakuliah.model';

/** Business logic untuk tabel matakuliah */
export class MataKuliahService {
  /** 1. Create mata kuliah */
  static async create(request: CreateMataKuliahRequest): Promise<MataKuliahResponse> {
    await MataKuliahService.ensureKodeAvailable(request.kode);

    const matakuliah = await prisma.mataKuliah.create({ data: request });
    return toMataKuliahResponse(matakuliah);
  }

  /** 2. Semua mata kuliah + mahasiswa yang mengikutinya (tiap mahasiswa hanya sekali) */
  static async getAllWithMahasiswa(): Promise<MataKuliahWithMahasiswaResponse[]> {
    const daftarMataKuliah = await prisma.mataKuliah.findMany({
      orderBy: { id: 'asc' },
      include: {
        kelas: {
          // DISTINCT berdasarkan mahasiswaId: walaupun seorang mahasiswa punya
          // banyak jadwal di mata kuliah yang sama, ia hanya diambil satu kali.
          distinct: ['mahasiswaId'],
          orderBy: { mahasiswa: { nama: 'asc' } },
          select: { mahasiswa: true },
        },
      },
    });

    return daftarMataKuliah.map(toMataKuliahWithMahasiswaResponse);
  }

  /** 3. Semua jadwal kelas (tanggal & jam) dari satu mata kuliah */
  static async getJadwal(id: number): Promise<JadwalMataKuliahResponse> {
    const matakuliah = await prisma.mataKuliah.findUnique({
      where: { id },
      include: {
        kelas: {
          include: { mahasiswa: true },
          orderBy: [{ tanggalKelas: 'asc' }, { jamKelas: 'asc' }, { mahasiswa: { nama: 'asc' } }],
        },
      },
    });

    if (!matakuliah) {
      throw MataKuliahService.notFound(id);
    }
    return toJadwalMataKuliahResponse(matakuliah);
  }

  /** 4. Update mata kuliah berdasarkan ID (boleh sebagian field) */
  static async update(id: number, request: UpdateMataKuliahRequest): Promise<MataKuliahResponse> {
    await MataKuliahService.findOrFail(id);
    if (request.kode !== undefined) {
      await MataKuliahService.ensureKodeAvailable(request.kode, id);
    }

    const matakuliah = await prisma.mataKuliah.update({ where: { id }, data: request });
    return toMataKuliahResponse(matakuliah);
  }

  /** 5. Hapus mata kuliah berdasarkan ID (jadwal kelasnya ikut terhapus karena ON DELETE CASCADE) */
  static async delete(id: number): Promise<MataKuliahResponse> {
    const matakuliah = await MataKuliahService.findOrFail(id);

    await prisma.mataKuliah.delete({ where: { id } });
    return toMataKuliahResponse(matakuliah);
  }

  /** Ambil mata kuliah atau lempar 404 jika tidak ada (dipakai juga oleh MahasiswaService) */
  static async findOrFail(id: number): Promise<MataKuliah> {
    const matakuliah = await prisma.mataKuliah.findUnique({ where: { id } });
    if (!matakuliah) {
      throw MataKuliahService.notFound(id);
    }
    return matakuliah;
  }

  /** Pastikan kode belum dipakai mata kuliah lain */
  private static async ensureKodeAvailable(kode: string, exceptId?: number): Promise<void> {
    const existing = await prisma.mataKuliah.findUnique({ where: { kode } });
    if (existing && existing.id !== exceptId) {
      throw new ResponseError(409, `Kode mata kuliah ${kode} sudah digunakan`);
    }
  }

  private static notFound(id: number): ResponseError {
    return new ResponseError(404, `Mata kuliah dengan id ${id} tidak ditemukan`);
  }
}
