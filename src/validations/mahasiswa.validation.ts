import { z } from 'zod';

/** Body untuk membuat mahasiswa baru (semua field wajib, field lain ditolak) */
export const CreateMahasiswaSchema = z.strictObject({
  nama: z
    .string({ error: 'nama wajib diisi' })
    .trim()
    .min(1, { error: 'nama tidak boleh kosong' })
    .max(100, { error: 'nama maksimal 100 karakter' }),
  nim: z
    .string({ error: 'nim wajib diisi' })
    .trim()
    .regex(/^\d{5,20}$/, { error: 'nim harus berupa 5-20 digit angka' }),
});

/** Body untuk update mahasiswa: boleh sebagian field, tapi minimal satu */
export const UpdateMahasiswaSchema = CreateMahasiswaSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Minimal satu field (nama / nim) harus dikirim',
);
