import { Router } from 'express';
import { MataKuliahController } from '../controllers/matakuliah.controller';

/** Semua route di file ini diawali /api/matakuliah */
const matakuliahRouter = Router();

matakuliahRouter.post('/', MataKuliahController.create);
matakuliahRouter.get('/', MataKuliahController.getAll);
matakuliahRouter.get('/:id/jadwal', MataKuliahController.getJadwal);
matakuliahRouter.put('/:id', MataKuliahController.update);
matakuliahRouter.patch('/:id', MataKuliahController.update);
matakuliahRouter.delete('/:id', MataKuliahController.delete);

export default matakuliahRouter;
