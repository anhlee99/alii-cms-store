import { z } from "zod/v4"

import { fileAssetSchema } from "@/app/(dashboard)/products/schemas/product-schema"

export const receiptPrintFormSchema = z
  .object({
    paperSize: z.literal("57mm"),
    copies: z.union([z.literal(1), z.literal(2)]),
    logoId: z.string(),
    storeName: z.string().min(2, "Vui lòng nhập tên cửa hàng."),
    address: z.string().min(2, "Vui lòng nhập địa chỉ."),
    phone: z.string().min(8, "Số điện thoại không hợp lệ."),
    footerMessage: z.string().min(2, "Vui lòng nhập lời cảm ơn."),
    showSku: z.boolean(),
    showQrPayment: z.boolean(),
    showCashier: z.boolean(),
    bankAccountId: z.string(),
  })
  .refine((values) => !values.showQrPayment || Boolean(values.bankAccountId), {
    path: ["bankAccountId"],
    message: "Vui lòng chọn tài khoản nhận QR.",
  })

export const receiptPrintSettingsSchema = z.object({
  paperSize: z.literal("57mm"),
  copies: z.union([z.literal(1), z.literal(2)]),
  logoId: z.string(),
  storeName: z.string(),
  address: z.string(),
  phone: z.string(),
  footerMessage: z.string(),
  showSku: z.boolean(),
  showQrPayment: z.boolean(),
  showCashier: z.boolean(),
  bankAccountId: z.string(),
  logo: fileAssetSchema.optional().nullable(),
})

export type ReceiptPrintFormValues = z.infer<typeof receiptPrintFormSchema>
