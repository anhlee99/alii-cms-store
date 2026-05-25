export type Branch = {
  id: string
  name: string
  address: string
  type: "store" | "warehouse"
  status: "active" | "inactive"
}

export type BranchPayload = {
  name: string
  address: string
  type: Branch["type"]
  status: Branch["status"]
}

export type InventoryBalance = {
  branchId: string
  branchName: string
  productId: string
  productName: string
  variantId: string
  variantName: string
  skuCode: string
  unitId: string
  unitName: string
  quantity: number
  lastCheckedAt: string
}

export type StockLedgerType = "in" | "out" | "transfer" | "adjust"

export type StockLedger = {
  id: string
  branchId: string
  branchName: string
  variantId: string
  productId: string
  productName: string
  skuCode: string
  unitId: string
  unitName: string
  type: StockLedgerType
  qtyChange: number
  balance: number
  refId: string
  importPrice?: number
  createdAt: string
}

export type InventoryVoucherLine = {
  productId: string
  variantId: string
  unitId: string
  quantity: number
  importPrice?: number
}

export type StockVoucher = {
  id: string
  code: string
  type: StockLedgerType
  branchId: string
  branchName: string
  targetBranchId?: string
  targetBranchName?: string
  totalQuantity: number
  attachmentFileIds: string[]
  note: string
  createdAt: string
}

export type InventoryVoucherPayload = {
  type: StockLedgerType
  branchId: string
  targetBranchId?: string
  note: string
  attachmentFileIds: string[]
  lines: InventoryVoucherLine[]
}
