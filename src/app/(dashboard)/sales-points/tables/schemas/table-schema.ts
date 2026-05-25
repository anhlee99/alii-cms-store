import { z } from "zod/v4"

export const tableFormSchema = z.object({
  name: z.string().min(2, "Tên bàn cần ít nhất 2 ký tự."),
  branchId: z.string().min(1, "Vui lòng chọn cửa hàng."),
  roomId: z.string().min(1, "Vui lòng chọn phòng/lầu."),
  status: z.enum(["active", "inactive"]),
})

export const tableSchema = tableFormSchema.extend({
  id: z.string(),
  branchName: z.string(),
  roomName: z.string(),
  createdAt: z.string(),
})

export const tableListResponseSchema = z.object({
  data: z.array(tableSchema),
})

export type TableFormValues = z.infer<typeof tableFormSchema>
