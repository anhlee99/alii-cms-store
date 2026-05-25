import { z } from "zod/v4"

export const bankAccountFormSchema = z.object({
  bankCode: z.string().min(1, "Vui lòng chọn ngân hàng."),
  accountNumber: z.string().min(6, "Số tài khoản không hợp lệ."),
  accountOwner: z.string().min(2, "Vui lòng nhập tên chủ tài khoản."),
  status: z.enum(["active", "closed"]),
})

export const bankAccountSchema = bankAccountFormSchema.extend({
  id: z.string(),
  bankName: z.string(),
  createdAt: z.string(),
})

export const bankAccountListResponseSchema = z.object({
  data: z.array(bankAccountSchema),
})

export type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>
