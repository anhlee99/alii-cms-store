import { z } from "zod/v4"

export const tableMenuItemFormSchema = z.object({
  id: z.string(),
  productId: z.string().min(1),
  productName: z.string(),
  skuCode: z.string(),
  unitId: z.string().min(1),
  unitName: z.string(),
  defaultPrice: z.number().nonnegative(),
  salePrice: z.number().nonnegative("Giá bán không được âm."),
  position: z.number().int().positive(),
})

export const tableMenuFormSchema = z.object({
  name: z.string().min(2, "Tên menu cần ít nhất 2 ký tự."),
  branchIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất một cửa hàng/kho."),
  items: z.array(tableMenuItemFormSchema).min(1, "Vui lòng thêm ít nhất một món."),
})

export const tableMenuSchema = tableMenuFormSchema.extend({
  id: z.string(),
  branchNames: z.array(z.string()),
  createdAt: z.string(),
})

export const tableMenuListResponseSchema = z.object({
  data: z.array(tableMenuSchema),
})

export type TableMenuFormValues = z.infer<typeof tableMenuFormSchema>
