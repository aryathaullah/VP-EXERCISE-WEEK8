/**
 * Dummy data sesuai soal:
 *  - 2 mata kuliah
 *  - masing-masing mata kuliah punya 2 mahasiswa
 *  - 1 mahasiswa tambahan (Fajar) yang mengikuti KEDUA mata kuliah
 *
 * Setiap mata kuliah dibuat 2 pertemuan, jadi satu mahasiswa punya beberapa baris
 * di tabel kelas. Ini sengaja, untuk membuktikan bahwa GET /api/matakuliah tetap
 * menampilkan tiap mahasiswa hanya satu kali per mata kuliah.
 *
 * Jalankan: pnpm prisma:seed
 */
import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { parseDate, parseTime } from '../src/utils/datetime.util';

const prisma = new PrismaClient();

interface Pertemuan {
  tanggal: string;
  jam: string;
}

/** Buat baris kelas untuk setiap kombinasi mahasiswa x pertemuan */
function buatJadwal(
  mahasiswaIds: number[],
  daftarPertemuan: Pertemuan[],
): Prisma.KelasCreateManyMatakuliahInput[] {
  return daftarPertemuan.flatMap((pertemuan) =>
    mahasiswaIds.map((mahasiswaId) => ({
      mahasiswaId,
      tanggalKelas: parseDate(pertemuan.tanggal),
      jamKelas: parseTime(pertemuan.jam),
    })),
  );
}

async function main(): Promise<void> {
  // Kosongkan semua tabel & reset auto increment agar id dummy selalu mulai dari 1
  await prisma.$executeRaw`TRUNCATE TABLE "kelas", "mahasiswa", "matakuliah" RESTART IDENTITY CASCADE`;

  // $transaction (array) dijalankan berurutan, jadi id mahasiswa = urutan di bawah
  const [budi, citra, dimas, eka, fajar] = await prisma.$transaction([
    prisma.mahasiswa.create({ data: { nama: 'Budi Santoso', nim: '0706012410001' } }),
    prisma.mahasiswa.create({ data: { nama: 'Citra Lestari', nim: '0706012410002' } }),
    prisma.mahasiswa.create({ data: { nama: 'Dimas Pratama', nim: '0706012410003' } }),
    prisma.mahasiswa.create({ data: { nama: 'Eka Wulandari', nim: '0706012410004' } }),
    prisma.mahasiswa.create({ data: { nama: 'Fajar Nugroho', nim: '0706012410005' } }),
  ]);

  // Mata kuliah 1: Budi, Citra + Fajar
  await prisma.mataKuliah.create({
    data: {
      nama: 'Pemrograman Mobile',
      kode: 'IF301',
      namaDosen: 'Dr. Hendra Wijaya',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Android_robot.svg',
      kelas: {
        createMany: {
          data: buatJadwal(
            [budi.id, citra.id, fajar.id],
            [
              { tanggal: '2026-12-07', jam: '08:00' },
              { tanggal: '2026-12-14', jam: '08:00' },
            ],
          ),
        },
      },
    },
  });

  // Mata kuliah 2: Dimas, Eka + Fajar
  await prisma.mataKuliah.create({
    data: {
      nama: 'Basis Data',
      kode: 'IF302',
      namaDosen: 'Sari Kusuma, M.Kom.',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Postgresql_elephant.svg',
      kelas: {
        createMany: {
          data: buatJadwal(
            [dimas.id, eka.id, fajar.id],
            [
              { tanggal: '2026-12-08', jam: '13:00' },
              { tanggal: '2026-12-15', jam: '13:00' },
            ],
          ),
        },
      },
    },
  });

  const [jumlahMataKuliah, jumlahMahasiswa, jumlahKelas] = await Promise.all([
    prisma.mataKuliah.count(),
    prisma.mahasiswa.count(),
    prisma.kelas.count(),
  ]);
  console.log(
    `Seed berhasil: ${jumlahMataKuliah} mata kuliah, ${jumlahMahasiswa} mahasiswa, ${jumlahKelas} jadwal kelas`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
