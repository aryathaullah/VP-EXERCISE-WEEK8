import 'dotenv/config';
import { app } from './app';
import { prisma } from './config/database';

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Akademik API berjalan di http://localhost:${PORT}`);
  console.log(`Dokumentasi Swagger : http://localhost:${PORT}/docs`);
});

/** Tutup server & koneksi database dengan rapi saat proses dihentikan (Ctrl+C) */
async function shutdown(signal: NodeJS.Signals): Promise<void> {
  console.log(`\n${signal} diterima, mematikan server...`);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', (signal) => void shutdown(signal));
process.on('SIGTERM', (signal) => void shutdown(signal));
