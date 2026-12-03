import { RequestHandler } from 'express';

/** Mencetak setiap request ke terminal, contoh: GET /api/mahasiswa 200 - 12ms */
export const loggerMiddleware: RequestHandler = (req, res, next) => {
  const startedAt = Date.now();

  res.on('finish', () => {
    const durasi = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${durasi}ms`);
  });

  next();
};
