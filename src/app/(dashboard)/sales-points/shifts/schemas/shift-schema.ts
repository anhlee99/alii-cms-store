import { z } from "zod/v4"

export const shiftCreateFormSchema = z.object({
  branchId: z.string().min(1, "Vui lòng chọn cửa hàng."),
  openingCash: z.coerce.number().min(0, "Tiền đầu ca không hợp lệ."),
  openingNote: z.string(),
  openedByEmployeeId: z.string().min(1, "Vui lòng chọn nhân viên mở ca."),
})

export const shiftCloseFormSchema = z.object({
  closingCash: z.coerce.number().min(0, "Tiền cuối ca không hợp lệ."),
  closingNote: z.string(),
  closedByEmployeeId: z.string().min(1, "Vui lòng chọn nhân viên kết ca."),
})

export const shiftSchema = z.object({
  id: z.string(),
  branchId: z.string(),
  branchName: z.string(),
  openedAt: z.string(),
  closedAt: z.string().optional(),
  openingCash: z.number(),
  revenue: z.number(),
  closingCash: z.number().optional(),
  status: z.enum(["open", "closed"]),
  openedByEmployeeId: z.string(),
  openedByEmployeeName: z.string(),
  closedByEmployeeId: z.string().optional(),
  closedByEmployeeName: z.string().optional(),
  openingNote: z.string(),
  closingNote: z.string().optional(),
})

export const shiftListResponseSchema = z.object({
  data: z.array(shiftSchema),
})

export type ShiftCreateFormValues = z.infer<typeof shiftCreateFormSchema>
export type ShiftCloseFormValues = z.infer<typeof shiftCloseFormSchema>
