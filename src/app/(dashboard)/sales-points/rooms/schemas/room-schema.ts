import { z } from "zod/v4"

export const roomFormSchema = z.object({
  name: z.string().min(2, "Tên phòng/lầu cần ít nhất 2 ký tự."),
  branchId: z.string().min(1, "Vui lòng chọn cửa hàng."),
  status: z.enum(["active", "inactive"]),
})

export const roomSchema = roomFormSchema.extend({
  id: z.string(),
  branchName: z.string(),
  createdAt: z.string(),
})

export const roomListResponseSchema = z.object({
  data: z.array(roomSchema),
})

export type RoomFormValues = z.infer<typeof roomFormSchema>
