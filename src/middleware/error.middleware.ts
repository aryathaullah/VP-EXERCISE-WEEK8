import { Prisma } from '@prisma/client';
import { ErrorRequestHandler, Response } from 'express';
import { ZodError } from 'zod';
import { ResponseError } from '../errors/response.error';
import { ErrorResponse } from '../models/web.model';

function sendError(res: Response, status: number, body: ErrorResponse): void {
  res.status(status).json(body);
}

/**
 * Error handler global. Semua error dari controller (lewat `next(error)`)
 * diubah menjadi response JSON { message, errors? } dengan status code yang sesuai.
 */
export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  // 1. Input (body / params) tidak lolos validasi Zod
  if (error instanceof ZodError) {
    sendError(res, 400, {
      message: 'Validasi gagal',
      errors: error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : 'body',
        message: issue.message,
      })),
    });
    return;
  }

  // 2. Error yang sengaja dilempar dari service (404, 409, ...)
  if (error instanceof ResponseError) {
    sendError(res, error.status, { message: error.message });
    return;
  }

  // 3. Error dari Prisma yang lolos dari pengecekan service (misal request bersamaan)
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      sendError(res, 409, { message: 'Data sudah ada (melanggar constraint unik)' });
      return;
    }
    if (error.code === 'P2025') {
      sendError(res, 404, { message: 'Data tidak ditemukan' });
      return;
    }
    if (error.code === 'P2003') {
      sendError(res, 400, { message: 'Relasi data (foreign key) tidak valid' });
      return;
    }
  }

  // 4. Database tidak bisa dihubungi (cek DATABASE_URL di .env). Detailnya sudah dicetak oleh Prisma.
  if (error instanceof Prisma.PrismaClientInitializationError) {
    sendError(res, 503, { message: 'Database tidak dapat diakses' });
    return;
  }

  // 5. Body request bukan JSON yang valid (dilempar oleh express.json())
  if (error instanceof SyntaxError && 'body' in error) {
    sendError(res, 400, { message: 'Body request harus berupa JSON yang valid' });
    return;
  }

  // 6. Selain itu: error tak terduga
  console.error(error);
  sendError(res, 500, { message: 'Terjadi kesalahan pada server' });
};
