/** Format standar response sukses: { message, data } */
export interface WebResponse<T> {
  message: string;
  data: T;
}

/** Detail kesalahan validasi per field */
export interface ErrorDetail {
  field: string;
  message: string;
}

/** Format standar response gagal: { message, errors? } */
export interface ErrorResponse {
  message: string;
  errors?: ErrorDetail[];
}

export function toWebResponse<T>(message: string, data: T): WebResponse<T> {
  return { message, data };
}
