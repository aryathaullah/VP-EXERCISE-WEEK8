/**
 * Error yang sengaja dilempar dari service ketika request tidak bisa diproses,
 * misalnya data tidak ditemukan (404) atau data duplikat (409).
 * Error middleware akan mengubahnya menjadi response JSON dengan status yang sesuai.
 */
export class ResponseError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ResponseError';
  }
}
