import { z } from 'zod';
import { idNumber } from './common.validation';

/** Parameter URL: /api/mahasiswa/:mahasiswaId/matakuliah/:matakuliahId */
export const EnrollParamSchema = z.object({
  mahasiswaId: idNumber,
  matakuliahId: idNumber,
});

/** Body untuk menambahkan mahasiswa ke mata kuliah beserta jadwalnya */
export const EnrollKelasSchema = z.strictObject({
  tanggalKelas: z.iso.date({ error: 'tanggalKelas wajib diisi dengan format YYYY-MM-DD' }),
  // precision -1 => hanya jam & menit (HH:mm), tanpa detik
  jamKelas: z.iso.time({ precision: -1, error: 'jamKelas wajib diisi dengan format HH:mm (contoh 08:00)' }),
});
