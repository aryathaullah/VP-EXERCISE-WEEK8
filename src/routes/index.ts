import { Router } from 'express';
import mahasiswaRouter from './mahasiswa.routes';
import matakuliahRouter from './matakuliah.routes';

/** Gabungan seluruh route API, di-mount pada prefix /api di app.ts */
const apiRouter = Router();

apiRouter.use('/mahasiswa', mahasiswaRouter);
apiRouter.use('/matakuliah', matakuliahRouter);

export default apiRouter;
