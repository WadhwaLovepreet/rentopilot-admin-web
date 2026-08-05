export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:6100/api/v1';

export type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
  errors?: Array<{ path: string; message: string }>;
};
