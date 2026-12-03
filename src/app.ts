import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './docs/openapi';
import { errorMiddleware } from './middleware/error.middleware';
import { loggerMiddleware } from './middleware/logger.middleware';
import { notFoundMiddleware } from './middleware/not-found.middleware';
import apiRouter from './routes';

export const app = express();

// ---------- Middleware global ----------
app.use(loggerMiddleware); // paling awal agar request dengan JSON rusak pun tetap tercatat
app.use(cors());
app.use(express.json());

// ---------- Health check ----------
app.get('/', (_req, res) => {
  res.json({ message: 'Akademik API berjalan', api: '/api', docs: '/docs' });
});

// ---------- Dokumentasi API (Swagger UI) ----------
app.get('/docs/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

// ---------- Route utama ----------
app.use('/api', apiRouter);

// ---------- Penanganan error (harus paling akhir) ----------
app.use(notFoundMiddleware);
app.use(errorMiddleware);
