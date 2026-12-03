import { NextFunction, Request, Response } from 'express';
import { toWebResponse } from '../models/web.model';
import { MahasiswaService } from '../services/mahasiswa.service';
import { IdParamSchema, Validation } from '../validations/common.validation';
import { EnrollKelasSchema, EnrollParamSchema } from '../validations/kelas.validation';
import { CreateMahasiswaSchema, UpdateMahasiswaSchema } from '../validations/mahasiswa.validation';

/**
 * Controller hanya bertugas: validasi input -> panggil service -> kirim response.
 * Semua error diteruskan ke error middleware lewat `next(error)`.
 */
export class MahasiswaController {
  /** POST /api/mahasiswa */
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const request = Validation.validate(CreateMahasiswaSchema, req.body);
      const data = await MahasiswaService.create(request);
      res.status(201).json(toWebResponse('Mahasiswa berhasil ditambahkan', data));
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/mahasiswa */
  static async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await MahasiswaService.getAll();
      res.status(200).json(toWebResponse('Berhasil mengambil data mahasiswa', data));
    } catch (error) {
      next(error);
    }
  }

  /** PUT / PATCH /api/mahasiswa/:id */
  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = Validation.validate(IdParamSchema, req.params);
      const request = Validation.validate(UpdateMahasiswaSchema, req.body);
      const data = await MahasiswaService.update(id, request);
      res.status(200).json(toWebResponse('Mahasiswa berhasil diperbarui', data));
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /api/mahasiswa/:id */
  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = Validation.validate(IdParamSchema, req.params);
      const data = await MahasiswaService.delete(id);
      res.status(200).json(toWebResponse('Mahasiswa berhasil dihapus', data));
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/mahasiswa/:mahasiswaId/matakuliah/:matakuliahId */
  static async enroll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { mahasiswaId, matakuliahId } = Validation.validate(EnrollParamSchema, req.params);
      const request = Validation.validate(EnrollKelasSchema, req.body);
      const data = await MahasiswaService.enroll(mahasiswaId, matakuliahId, request);
      res.status(201).json(toWebResponse('Mahasiswa berhasil ditambahkan ke mata kuliah', data));
    } catch (error) {
      next(error);
    }
  }
}
