import { z } from "zod/v4"

export const inventoryVoucherSchema = z.object({
  type: z.enum(["in", "out", "transfer", "adjust"]),
  branchId: z.string().min(1, "Vui lòng chọn cửa hàng/kho."),
  targetBranchId: z.string(),
  note: z.string(),
  attachmentFileIds: z.array(z.string()),
  lines: z
    .array(
      z.object({
        productId: z.string().min(1, "Vui lòng chọn sản phẩm."),
        variantId: z.string().min(1, "Vui lòng chọn biến thể."),
        unitId: z.string().min(1, "Vui lòng chọn đơn vị."),
        quantity: z.coerce.number(),
        importPrice: z.coerce.number().min(0, "Giá nhập không hợp lệ."),
      }),
    )
    .min(1, "Phiếu cần ít nhất 1 dòng sản phẩm."),
}).refine(
  (value) =>
    value.type !== "transfer" ||
    (value.targetBranchId && value.targetBranchId !== value.branchId),
  {
    message: "Vui lòng chọn kho nhận khác kho xuất.",
    path: ["targetBranchId"],
  },
).refine(
  (value) =>
    value.type === "adjust"
      ? value.lines.every((line) => line.quantity !== 0)
      : value.lines.every((line) => line.quantity > 0),
  {
    message: "Số lượng nhập/chuyển phải dương; điều chỉnh phải khác 0.",
    path: ["lines"],
  },
).refine(
  (value) =>
    value.type !== "in" ||
    value.lines.every((line) => line.importPrice >= 0),
  {
    message: "Nhập kho cần giá nhập cho từng sản phẩm.",
    path: ["lines"],
  },
)

export const inventoryBalanceSchema = z.object({
  branchId: z.string(),
  branchName: z.string(),
  productId: z.string(),
  productName: z.string(),
  variantId: z.string(),
  variantName: z.string(),
  skuCode: z.string(),
  unitId: z.string(),
  unitName: z.string(),
  quantity: z.number(),
  lastCheckedAt: z.string(),
})

export const stockLedgerSchema = z.object({
  id: z.string(),
  branchId: z.string(),
  branchName: z.string(),
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  skuCode: z.string(),
  unitId: z.string(),
  unitName: z.string(),
  type: z.enum(["in", "out", "transfer", "adjust"]),
  qtyChange: z.number(),
  balance: z.number(),
  refId: z.string(),
  importPrice: z.number().optional(),
  createdAt: z.string(),
})

export const stockVoucherSchema = z.object({
  id: z.string(),
  code: z.string(),
  type: z.enum(["in", "out", "transfer", "adjust"]),
  branchId: z.string(),
  branchName: z.string(),
  targetBranchId: z.string().optional(),
  targetBranchName: z.string().optional(),
  totalQuantity: z.number(),
  attachmentFileIds: z.array(z.string()),
  note: z.string(),
  createdAt: z.string(),
})

export const inventoryBalanceListResponseSchema = z.object({
  data: z.array(inventoryBalanceSchema),
})

export const stockLedgerListResponseSchema = z.object({
  data: z.array(stockLedgerSchema),
})

export const stockVoucherListResponseSchema = z.object({
  data: z.array(stockVoucherSchema),
})

export type InventoryVoucherFormValues = z.infer<typeof inventoryVoucherSchema>
