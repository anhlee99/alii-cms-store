import { z } from "zod/v4"

export const posShiftSchema = z.object({
  id: z.string(),
  branchId: z.string(),
  branchName: z.string(),
  openedAt: z.string(),
  closedAt: z.string().optional(),
  openingCash: z.number(),
  revenue: z.number(),
  soldOrderCount: z.number().optional(),
  closingCash: z.number().optional(),
  status: z.enum(["open", "closed"]),
  openedByEmployeeId: z.string(),
  openedByEmployeeName: z.string(),
  closedByEmployeeId: z.string().optional(),
  closedByEmployeeName: z.string().optional(),
  openingNote: z.string(),
  closingNote: z.string().optional(),
})

export const posEmployeeOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  thumbId: z.string(),
  gender: z.enum(["male", "female", "other"]),
  birthday: z.string(),
  username: z.string(),
  role: z.enum(["admin", "manager", "cashier", "warehouse", "staff"]),
  status: z.enum(["active", "inactive"]),
  fileIds: z.array(z.string()),
  createdAt: z.string(),
  thumb: z.unknown().optional().nullable(),
  files: z.array(z.unknown()).optional(),
})

export const posEmployeeListResponseSchema = z.object({
  data: z.array(posEmployeeOptionSchema),
})

const fileAssetSchema = z.object({
  id: z.string(),
  batch: z.string(),
  fileName: z.string(),
  fileSize: z.number(),
  fileType: z.string(),
  fileAlt: z.string(),
  ownId: z.string(),
  fullUrl: z.string(),
  createdAt: z.string(),
})

const posCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  parentId: z.string().nullable(),
  status: z.enum(["active", "inactive"]),
})

export const posCategoryListResponseSchema = z.object({
  data: z.array(posCategorySchema),
})

export const posProductListResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      vatRate: z.number(),
      thumbId: z.string(),
      galleryIds: z.array(z.string()),
      shortDescription: z.string(),
      longDescription: z.string(),
      categoryIds: z.array(z.string()),
      status: z.enum(["active", "draft", "inactive"]),
      createdAt: z.string(),
      thumb: fileAssetSchema.nullable().optional(),
      gallery: z.array(fileAssetSchema).optional(),
      categories: z.array(posCategorySchema).optional(),
      variant: z.object({
        id: z.string(),
        productId: z.string(),
        name: z.string(),
        skuCode: z.string(),
        thumbId: z.string(),
        galleryIds: z.array(z.string()),
        barcode: z.string(),
        retailPrice: z.number(),
        macCost: z.number(),
        units: z.array(
          z.object({
            id: z.string(),
            variantId: z.string(),
            unitName: z.string(),
            isBase: z.boolean(),
            convertRate: z.number(),
            retailPrice: z.number(),
          }),
        ),
        ingredients: z.array(
          z.object({
            id: z.string(),
            variantId: z.string(),
            ingredientProductId: z.string(),
            ingredientProductName: z.string(),
            variantUnitId: z.string(),
            unitName: z.string(),
            quantity: z.number(),
          }),
        ),
      }),
    }),
  ),
})

export const posRoomListResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      branchId: z.string(),
      branchName: z.string(),
      status: z.enum(["active", "inactive"]),
      createdAt: z.string(),
    }),
  ),
})

export const posTableListResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      branchId: z.string(),
      branchName: z.string(),
      roomId: z.string(),
      roomName: z.string(),
      status: z.enum(["active", "inactive"]),
      createdAt: z.string(),
    }),
  ),
})

export const posCustomerSchema = z.object({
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

export const posCustomerListResponseSchema = z.object({
  data: z.array(posCustomerSchema),
  pagination: z.object({
    limit: z.number(),
    offset: z.number(),
    totalRecord: z.number(),
  }),
})

export const posBankAccountListResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      bankCode: z.string(),
      bankName: z.string(),
      accountNumber: z.string(),
      accountOwner: z.string(),
      status: z.enum(["active", "closed"]),
      createdAt: z.string(),
    }),
  ),
})

export const posCustomerFormSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên khách hàng."),
  phone: z.string().trim().min(8, "Số điện thoại không hợp lệ."),
  birthday: z.string().min(1, "Vui lòng chọn ngày sinh."),
  note: z.string().max(500, "Ghi chú không được vượt quá 500 ký tự."),
})

export const posPaymentSchema = z
  .object({
    paymentMethod: z.enum(["cash", "bank_transfer"]),
    cashReceived: z.number().min(0),
    bankAccountId: z.string(),
    paymentCode: z.string(),
  })
  .superRefine((value, context) => {
    if (value.paymentMethod === "bank_transfer" && !value.bankAccountId) {
      context.addIssue({
        code: "custom",
        path: ["bankAccountId"],
        message: "Vui lòng chọn tài khoản nhận thanh toán.",
      })
    }
  })

export const posCloseShiftFormSchema = z.object({
  closingCash: z.coerce.number().min(0, "Tiền cuối ca không hợp lệ."),
  closingNote: z.string(),
  closedByEmployeeId: z.string().min(1, "Vui lòng chọn nhân viên kết ca."),
})

export type PosCloseShiftFormValues = z.infer<typeof posCloseShiftFormSchema>
export type PosProduct = z.infer<typeof posProductListResponseSchema>["data"][number]
export type PosCategory = z.infer<typeof posCategoryListResponseSchema>["data"][number]
export type PosRoom = z.infer<typeof posRoomListResponseSchema>["data"][number]
export type PosTable = z.infer<typeof posTableListResponseSchema>["data"][number]
export type PosBankAccount = z.infer<
  typeof posBankAccountListResponseSchema
>["data"][number]
export type PosCustomer = z.infer<typeof posCustomerSchema>
export type PosCustomerFormValues = z.infer<typeof posCustomerFormSchema>
export type PosPaymentValues = z.infer<typeof posPaymentSchema>

export type PosOrderItem = {
  productId: string
  productName: string
  unitId: string
  unitName: string
  unitPrice: number
  vatRate: number
  quantity: number
  note: string
  noteExpanded: boolean
}

export type PosOrderDraft = {
  id: string
  sequence: number
  customer: PosCustomer | null
  table: PosTable | null
  items: PosOrderItem[]
}
