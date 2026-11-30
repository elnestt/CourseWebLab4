import { isAxiosError } from 'axios';

export function getErrorMessage(
  error: unknown,
  fallback = 'Сталася непередбачена помилка'
): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { error?: string; message?: string } | undefined;
    return data?.error ?? data?.message ?? error.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
