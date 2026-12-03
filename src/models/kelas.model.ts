import { Kelas, Mahasiswa, MataKuliah } from '@prisma/client';
import { z } from 'zod';
import { formatDate, formatTime } from '../utils/datetime.util';
import { EnrollKelasSchema } from '../validations/kelas.validation';
import { MahasiswaResponse, toMahasiswaResponse } from './mahasiswa.model';

// ---------- Request ----------
export type EnrollKelasRequest = z.infer<typeof EnrollKelasSchema>;

// ---------- Response ----------
/** Baris kelas lengkap dengan relasi mahasiswa & mata kuliah */
export type KelasWithRelasi = Kelas & {
  mahasiswa: Mahasiswa;
  matakuliah: MataKuliah;
};

export interface KelasResponse {
  id: number;
  tanggalKelas: string;
  jamKelas: string;
  mahasiswa: MahasiswaResponse;
  matakuliah: {
    id: number;
    kode: string;
    nama: string;
  };
}

export function toKelasResponse(kelas: KelasWithRelasi): KelasResponse {
  return {
    id: kelas.id,
    tanggalKelas: formatDate(kelas.tanggalKelas),
    jamKelas: formatTime(kelas.jamKelas),
    mahasiswa: toMahasiswaResponse(kelas.mahasiswa),
    matakuliah: {
      id: kelas.matakuliah.id,
      kode: kelas.matakuliah.kode,
      nama: kelas.matakuliah.nama,
    },
  };
}
