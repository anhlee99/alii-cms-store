import { AxiosError } from "axios"
import { ZodError } from "zod/v4"

export type NormalizedError = {
  message: string
  code?: string
}

type BackendErrorResponse = {
  message?: string
  error?: string
  code?: string
}

export function normalizeError(error: unknown): NormalizedError {
  if (error instanceof ZodError) {
    return {
      message: error.issues[0]?.message ?? "Dữ liệu không hợp lệ.",
      code: "VALIDATION_ERROR",
    }
  }

  if (error instanceof AxiosError) {
    const data = error.response?.data as BackendErrorResponse | undefined

    return {
      message:
        data?.message ??
        data?.error ??
        "Không thể kết nối máy chủ. Vui lòng thử lại.",
      code: data?.code ?? error.code,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message || "Đã có lỗi xảy ra. Vui lòng thử lại.",
    }
  }

  return {
    message: "Đã có lỗi xảy ra. Vui lòng thử lại.",
  }
}
