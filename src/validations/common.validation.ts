import { z } from 'zod';

/** ID pada URL selalu string, jadi di-coerce ke number lalu dicek bilangan bulat positif */
export const idNumber = z.coerce
  .number({ error: 'harus berupa angka' })
  .int({ error: 'harus bilangan bulat' })
  .positive({ error: 'harus lebih besar dari 0' });

/** Untuk route dengan parameter `:id` */
export const IdParamSchema = z.object({ id: idNumber });

/**
 * Helper validasi terpusat.
 * Jika data tidak valid, `parse` melempar ZodError yang nantinya
 * diubah menjadi response 400 oleh error middleware.
 */
export class Validation {
  static validate<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
    return schema.parse(data);
  }
}
