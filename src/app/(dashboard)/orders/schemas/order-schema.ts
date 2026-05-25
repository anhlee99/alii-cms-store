import { z } from "zod/v4"

export const orderFiltersSchema = z.object({
  createdAtFrom: z.string(),
  createdAtTo: z.string(),
  orderCode: z.string(),
  customerPhone: z.string(),
})

export const orderDtoSchema = z.object({
  orderId: z.string(),
  orderCode: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  cashierName: z.string(),
  subtotal: z.number(),
  discountAmount: z.number(),
  vatAmount: z.number(),
  totalAmount: z.number(),
  paymentStatus: z.enum(["paid", "unpaid", "processing", "failed"]),
  createdAt: z.string(),
})

export const orderListResponseSchema = z.object({
  data: z.array(orderDtoSchema),
  pagination: z.object({
    limit: z.number(),
    offset: z.number(),
    totalRecord: z.number(),
  }),
})

export const orderQuerySchema = orderFiltersSchema.extend({
  limit: z.number().min(1).max(100),
  offset: z.number().min(0),
})

export type OrderFiltersForm = z.infer<typeof orderFiltersSchema>
export type Order = z.infer<typeof orderDtoSchema>
export type OrderQuery = z.infer<typeof orderQuerySchema>
