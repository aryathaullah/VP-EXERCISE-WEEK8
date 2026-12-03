import { Kelas, Mahasiswa, MataKuliah } from '@prisma/client';
import { z } from 'zod';
import { formatDate, formatTime } from '../utils/datetime.util';
import { CreateMataKuliahSchema, UpdateMataKuliahSchema } from '../validations/matakuliah.validation';
import { MahasiswaResponse, toMahasiswaResponse } from './mahasiswa.model';

// ---------- Request ----------
export type CreateMataKuliahRequest = z.infer<typeof CreateMataKuliahSchema>;
export type UpdateMataKuliahRequest = z.infer<typeof UpdateMataKuliahSchema>;

// ---------- Bentuk data hasil query Prisma ----------
/** Mata kuliah + daftar kelas (sudah DISTINCT per mahasiswa) */
export type MataKuliahWithPeserta = MataKuliah & {
  kelas: { mahasiswa: Mahasiswa }[];
};

/** Mata kuliah + seluruh baris kelas (untuk jadwal) */
export type MataKuliahWithJadwal = MataKuliah & {
  kelas: (Kelas & { mahasiswa: Mahasiswa })[];
};

// ---------- Response ----------
export interface MataKuliahResponse {
  id: number;
  nama: string;
  kode: string;
  namaDosen: string;
  imageUrl: string;
}

export interface MataKuliahWithMahasiswaResponse extends MataKuliahResponse {
  jumlahMahasiswa: number;
  mahasiswa: MahasiswaResponse[];
}

export interface PesertaJadwal extends MahasiswaResponse {
  kelasId: number;
}

/** Satu pertemuan (tanggal + jam) beserta mahasiswa yang terdaftar */
export interface JadwalKelas {
  tanggalKelas: string;
  jamKelas: string;
  jumlahPeserta: number;
  peserta: PesertaJadwal[];
}

export interface JadwalMataKuliahResponse {
  matakuliah: MataKuliahResponse;
  totalPertemuan: number;
  jadwal: JadwalKelas[];
}

export function toMataKuliahResponse(matakuliah: MataKuliah): MataKuliahResponse {
  return {
    id: matakuliah.id,
    nama: matakuliah.nama,
    kode: matakuliah.kode,
    namaDosen: matakuliah.namaDosen,
    imageUrl: matakuliah.imageUrl,
  };
}

export function toMataKuliahWithMahasiswaResponse(
  matakuliah: MataKuliahWithPeserta,
): MataKuliahWithMahasiswaResponse {
  const mahasiswa = matakuliah.kelas.map((kelas) => toMahasiswaResponse(kelas.mahasiswa));
  return {
    ...toMataKuliahResponse(matakuliah),
    jumlahMahasiswa: mahasiswa.length,
    mahasiswa,
  };
}

/**
 * Kelompokkan baris kelas berdasarkan pertemuan (tanggal + jam).
 * Baris kelas harus sudah terurut berdasarkan tanggal lalu jam (dilakukan di query).
 */
export function toJadwalMataKuliahResponse(matakuliah: MataKuliahWithJadwal): JadwalMataKuliahResponse {
  const pertemuan = new Map<string, JadwalKelas>();

  for (const kelas of matakuliah.kelas) {
    const tanggalKelas = formatDate(kelas.tanggalKelas);
    const jamKelas = formatTime(kelas.jamKelas);
    const key = `${tanggalKelas} ${jamKelas}`;

    let jadwal = pertemuan.get(key);
    if (!jadwal) {
      jadwal = { tanggalKelas, jamKelas, jumlahPeserta: 0, peserta: [] };
      pertemuan.set(key, jadwal);
    }
    jadwal.peserta.push({ kelasId: kelas.id, ...toMahasiswaResponse(kelas.mahasiswa) });
    jadwal.jumlahPeserta = jadwal.peserta.length;
  }

  return {
    matakuliah: toMataKuliahResponse(matakuliah),
    totalPertemuan: pertemuan.size,
    jadwal: [...pertemuan.values()],
  };
}
