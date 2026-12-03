import { z } from 'zod';

/** Body untuk membuat mata kuliah baru */
export const CreateMataKuliahSchema = z.strictObject({
  nama: z
    .string({ error: 'nama wajib diisi' })
    .trim()
    .min(1, { error: 'nama tidak boleh kosong' })
    .max(100, { error: 'nama maksimal 100 karakter' }),
  // kode disimpan dalam huruf kapital supaya "if301" dan "IF301" dianggap sama
  kode: z
    .string({ error: 'kode wajib diisi' })
    .trim()
    .toUpperCase()
    .min(1, { error: 'kode tidak boleh kosong' })
    .max(20, { error: 'kode maksimal 20 karakter' }),
  namaDosen: z
    .string({ error: 'namaDosen wajib diisi' })
    .trim()
    .min(1, { error: 'namaDosen tidak boleh kosong' })
    .max(100, { error: 'namaDosen maksimal 100 karakter' }),
  imageUrl: z.url({ protocol: /^https?$/, error: 'imageUrl harus berupa URL http/https yang valid' }),
});

/** Body untuk update mata kuliah: boleh sebagian field, tapi minimal satu */
export const UpdateMataKuliahSchema = CreateMataKuliahSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Minimal satu field (nama / kode / namaDosen / imageUrl) harus dikirim',
);
