import { z } from "zod/v4"

export const branchFormSchema = z.object({
  name: z.string().min(2, "Tên cửa hàng/kho cần ít nhất 2 ký tự."),
  address: z.string().min(2, "Địa chỉ cần ít nhất 2 ký tự."),
  type: z.enum(["store", "warehouse"]),
  status: z.enum(["active", "inactive"]),
})

export const branchSchema = branchFormSchema.extend({
  id: z.string(),
})

export const branchListResponseSchema = z.object({
  data: z.array(branchSchema),
})

export type BranchFormValues = z.infer<typeof branchFormSchema>
