import { z } from "zod/v4"

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên khách hàng."),
  phone: z.string().trim().min(8, "Số điện thoại không hợp lệ."),
  birthday: z.string().min(1, "Vui lòng chọn ngày sinh."),
  note: z.string().max(500, "Ghi chú không được vượt quá 500 ký tự."),
})

export const customerPaginationQuerySchema = z.object({
  limit: z.number().min(1).max(100),
  offset: z.number().min(0),
})

export const customerDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  birthday: z.string(),
  note: z.string(),
  createdAt: z.string(),
  orderCount: z.number(),
  totalSpent: z.number(),
  lastUsedAt: z.string().nullable(),
})

export const customerOrderDtoSchema = z.object({
  orderId: z.string(),
  orderCode: z.string(),
  paymentStatus: z.enum(["paid", "unpaid", "processing", "failed"]),
  totalAmount: z.number(),
  createdAt: z.string(),
})

const paginationSchema = z.object({
  limit: z.number(),
  offset: z.number(),
  totalRecord: z.number(),
})

export const customerListResponseSchema = z.object({
  data: z.array(customerDtoSchema),
  pagination: paginationSchema,
})

export const customerDetailResponseSchema = z.object({
  data: customerDtoSchema,
  orders: z.array(customerOrderDtoSchema),
  pagination: paginationSchema,
})

export type CustomerFormValues = z.infer<typeof customerFormSchema>
