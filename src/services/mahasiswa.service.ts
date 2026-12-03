import { Mahasiswa } from '@prisma/client';
import { prisma } from '../config/database';
import { ResponseError } from '../errors/response.error';
import { EnrollKelasRequest, KelasResponse, toKelasResponse } from '../models/kelas.model';
import {
  CreateMahasiswaRequest,
  MahasiswaResponse,
  UpdateMahasiswaRequest,
  toMahasiswaResponse,
} from '../models/mahasiswa.model';
import { parseDate, parseTime } from '../utils/datetime.util';
import { MataKuliahService } from './matakuliah.service';

/** Business logic untuk tabel mahasiswa (dan pendaftaran ke tabel kelas) */
export class MahasiswaService {
  /** 1. Create mahasiswa */
  static async create(request: CreateMahasiswaRequest): Promise<MahasiswaResponse> {
    await MahasiswaService.ensureNimAvailable(request.nim);

    const mahasiswa = await prisma.mahasiswa.create({ data: request });
    return toMahasiswaResponse(mahasiswa);
  }

  /** 2. Tampilkan semua mahasiswa */
  static async getAll(): Promise<MahasiswaResponse[]> {
    const daftarMahasiswa = await prisma.mahasiswa.findMany({ orderBy: { id: 'asc' } });
    return daftarMahasiswa.map(toMahasiswaResponse);
  }

  /** 3. Update mahasiswa berdasarkan ID (boleh sebagian field) */
  static async update(id: number, request: UpdateMahasiswaRequest): Promise<MahasiswaResponse> {
    await MahasiswaService.findOrFail(id);
    if (request.nim !== undefined) {
      await MahasiswaService.ensureNimAvailable(request.nim, id);
    }

    const mahasiswa = await prisma.mahasiswa.update({ where: { id }, data: request });
    return toMahasiswaResponse(mahasiswa);
  }

  /** 4. Hapus mahasiswa berdasarkan ID (jadwal kelasnya ikut terhapus karena ON DELETE CASCADE) */
  static async delete(id: number): Promise<MahasiswaResponse> {
    const mahasiswa = await MahasiswaService.findOrFail(id);

    await prisma.mahasiswa.delete({ where: { id } });
    return toMahasiswaResponse(mahasiswa);
  }

  /** 5. Tambahkan mahasiswa ke mata kuliah tertentu beserta tanggal & jam kelas */
  static async enroll(
    mahasiswaId: number,
    matakuliahId: number,
    request: EnrollKelasRequest,
  ): Promise<KelasResponse> {
    await MahasiswaService.findOrFail(mahasiswaId);
    await MataKuliahService.findOrFail(matakuliahId);

    const tanggalKelas = parseDate(request.tanggalKelas);
    const jamKelas = parseTime(request.jamKelas);

    const sudahTerdaftar = await prisma.kelas.findUnique({
      where: { jadwalUnik: { matakuliahId, mahasiswaId, tanggalKelas, jamKelas } },
    });
    if (sudahTerdaftar) {
      throw new ResponseError(
        409,
        `Mahasiswa sudah terdaftar di mata kuliah ini pada ${request.tanggalKelas} jam ${request.jamKelas}`,
      );
    }

    const kelas = await prisma.kelas.create({
      data: { mahasiswaId, matakuliahId, tanggalKelas, jamKelas },
      include: { mahasiswa: true, matakuliah: true },
    });
    return toKelasResponse(kelas);
  }

  /** Ambil mahasiswa atau lempar 404 jika tidak ada */
  static async findOrFail(id: number): Promise<Mahasiswa> {
    const mahasiswa = await prisma.mahasiswa.findUnique({ where: { id } });
    if (!mahasiswa) {
      throw new ResponseError(404, `Mahasiswa dengan id ${id} tidak ditemukan`);
    }
    return mahasiswa;
  }

  /** Pastikan NIM belum dipakai mahasiswa lain */
  private static async ensureNimAvailable(nim: string, exceptId?: number): Promise<void> {
    const existing = await prisma.mahasiswa.findUnique({ where: { nim } });
    if (existing && existing.id !== exceptId) {
      throw new ResponseError(409, `NIM ${nim} sudah digunakan`);
    }
  }
}
