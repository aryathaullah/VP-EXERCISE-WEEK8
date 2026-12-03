import { Mahasiswa } from '@prisma/client';
import { z } from 'zod';
import { CreateMahasiswaSchema, UpdateMahasiswaSchema } from '../validations/mahasiswa.validation';

// ---------- Request (diturunkan langsung dari schema Zod) ----------
export type CreateMahasiswaRequest = z.infer<typeof CreateMahasiswaSchema>;
export type UpdateMahasiswaRequest = z.infer<typeof UpdateMahasiswaSchema>;

// ---------- Response ----------
export interface MahasiswaResponse {
  id: number;
  nama: string;
  nim: string;
}

export function toMahasiswaResponse(mahasiswa: Mahasiswa): MahasiswaResponse {
  return {
    id: mahasiswa.id,
    nama: mahasiswa.nama,
    nim: mahasiswa.nim,
  };
}
