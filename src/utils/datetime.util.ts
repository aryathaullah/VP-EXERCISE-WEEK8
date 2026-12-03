/**
 * Helper konversi tanggal & jam.
 *
 * Kolom `tanggalKelas` bertipe DATE dan `jamKelas` bertipe TIME di PostgreSQL,
 * sedangkan Prisma merepresentasikan keduanya sebagai objek `Date`.
 * Semua konversi memakai UTC supaya hasilnya tidak bergeser karena zona waktu server.
 */

/** "2026-12-07" -> Date (2026-12-07T00:00:00Z) untuk disimpan ke kolom DATE */
export function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** "08:00" -> Date (1970-01-01T08:00:00Z) untuk disimpan ke kolom TIME */
export function parseTime(value: string): Date {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

/** Date dari kolom DATE -> "YYYY-MM-DD" */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Date dari kolom TIME -> "HH:mm" */
export function formatTime(date: Date): string {
  return date.toISOString().slice(11, 16);
}
