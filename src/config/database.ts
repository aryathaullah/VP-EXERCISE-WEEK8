import { PrismaClient } from '@prisma/client';

/**
 * Satu instance PrismaClient dipakai bersama oleh seluruh aplikasi
 * (membuat banyak instance akan membuka banyak koneksi ke database).
 */
export const prisma = new PrismaClient({
  log: ['warn', 'error'],
});
