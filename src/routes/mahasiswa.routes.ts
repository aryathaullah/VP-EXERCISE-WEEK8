import { Router } from 'express';
import { MahasiswaController } from '../controllers/mahasiswa.controller';

/** Semua route di file ini diawali /api/mahasiswa */
const mahasiswaRouter = Router();

mahasiswaRouter.post('/', MahasiswaController.create);
mahasiswaRouter.get('/', MahasiswaController.getAll);
mahasiswaRouter.put('/:id', MahasiswaController.update);
mahasiswaRouter.patch('/:id', MahasiswaController.update);
mahasiswaRouter.delete('/:id', MahasiswaController.delete);
mahasiswaRouter.post('/:mahasiswaId/matakuliah/:matakuliahId', MahasiswaController.enroll);

export default mahasiswaRouter;
