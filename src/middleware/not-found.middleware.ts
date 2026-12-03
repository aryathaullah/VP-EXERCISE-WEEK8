import { RequestHandler } from 'express';
import { ErrorResponse } from '../models/web.model';

/** Dipanggil jika tidak ada route yang cocok dengan request */
export const notFoundMiddleware: RequestHandler = (req, res) => {
  const body: ErrorResponse = {
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  };
  res.status(404).json(body);
};
