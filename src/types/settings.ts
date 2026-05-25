import type { FileAsset } from "@/types/files"

export type TableMenuItem = {
  id: string
  productId: string
  productName: string
  skuCode: string
  unitId: string
  unitName: string
  defaultPrice: number
  salePrice: number
  position: number
}

export type TableMenu = {
  id: string
  name: string
  branchIds: string[]
  branchNames: string[]
  items: TableMenuItem[]
  createdAt: string
}

export type TableMenuPayload = {
  name: string
  branchIds: string[]
  items: Array<{
    productId: string
    unitId: string
    salePrice: number
    position: number
  }>
}

export type TableMenuListResponse = {
  data: TableMenu[]
}

export type BankAccountStatus = "active" | "closed"

export type BankAccount = {
  id: string
  bankCode: string
  bankName: string
  accountNumber: string
  accountOwner: string
  status: BankAccountStatus
  createdAt: string
}

export type BankAccountPayload = {
  bankCode: string
  accountNumber: string
  accountOwner: string
  status: BankAccountStatus
}

export type BankAccountListResponse = {
  data: BankAccount[]
}

export type ReceiptPrintSettings = {
  paperSize: "57mm"
  copies: 1 | 2
  logoId: string
  storeName: string
  address: string
  phone: string
  footerMessage: string
  showSku: boolean
  showQrPayment: boolean
  showCashier: boolean
  bankAccountId: string
  logo?: FileAsset | null
}

export type ReceiptPrintSettingsPayload = Omit<ReceiptPrintSettings, "logo">
