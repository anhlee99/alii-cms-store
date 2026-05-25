import { z } from "zod/v4"

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Tên danh mục cần ít nhất 2 ký tự."),
  parentId: z.string().nullable(),
  status: z.enum(["active", "inactive"]),
})

export const categorySchema = categoryFormSchema.extend({
  id: z.string(),
})

export const categoryListResponseSchema = z.object({
  data: z.array(categorySchema),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>
