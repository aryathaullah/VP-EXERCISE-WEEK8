import { NextFunction, Request, Response } from 'express';
import { toWebResponse } from '../models/web.model';
import { MataKuliahService } from '../services/matakuliah.service';
import { IdParamSchema, Validation } from '../validations/common.validation';
import { CreateMataKuliahSchema, UpdateMataKuliahSchema } from '../validations/matakuliah.validation';

/**
 * Controller hanya bertugas: validasi input -> panggil service -> kirim response.
 * Semua error diteruskan ke error middleware lewat `next(error)`.
 */
export class MataKuliahController {
  /** POST /api/matakuliah */
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const request = Validation.validate(CreateMataKuliahSchema, req.body);
      const data = await MataKuliahService.create(request);
      res.status(201).json(toWebResponse('Mata kuliah berhasil ditambahkan', data));
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/matakuliah */
  static async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await MataKuliahService.getAllWithMahasiswa();
      res.status(200).json(toWebResponse('Berhasil mengambil data mata kuliah', data));
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/matakuliah/:id/jadwal */
  static async getJadwal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = Validation.validate(IdParamSchema, req.params);
      const data = await MataKuliahService.getJadwal(id);
      res.status(200).json(toWebResponse('Berhasil mengambil jadwal kelas', data));
    } catch (error) {
      next(error);
    }
  }

  /** PUT / PATCH /api/matakuliah/:id */
  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = Validation.validate(IdParamSchema, req.params);
      const request = Validation.validate(UpdateMataKuliahSchema, req.body);
      const data = await MataKuliahService.update(id, request);
      res.status(200).json(toWebResponse('Mata kuliah berhasil diperbarui', data));
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /api/matakuliah/:id */
  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = Validation.validate(IdParamSchema, req.params);
      const data = await MataKuliahService.delete(id);
      res.status(200).json(toWebResponse('Mata kuliah berhasil dihapus', data));
    } catch (error) {
      next(error);
    }
  }
}
