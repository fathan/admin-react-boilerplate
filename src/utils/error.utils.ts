import { AxiosError } from "axios";

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  // Interceptor di `services/api.ts` me-reject objek biasa: { message, status, errors }
  if (typeof error === "object" && error && "message" in error) {
    const { message } = error;
    if (typeof message === "string" && message) return message;
  }

  return "Terjadi kesalahan yang tidak diketahui";
}