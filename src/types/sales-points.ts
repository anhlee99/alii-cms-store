export type SalesPointStatus = "active" | "inactive"

export type SalesRoom = {
  id: string
  name: string
  branchId: string
  branchName: string
  status: SalesPointStatus
  createdAt: string
}

export type SalesRoomPayload = {
  name: string
  branchId: string
  status: SalesPointStatus
}

export type SalesTable = {
  id: string
  name: string
  branchId: string
  branchName: string
  roomId: string
  roomName: string
  status: SalesPointStatus
  createdAt: string
}

export type SalesTablePayload = {
  name: string
  branchId: string
  roomId: string
  status: SalesPointStatus
}

export type SalesShiftStatus = "open" | "closed"

export type SalesShift = {
  id: string
  branchId: string
  branchName: string
  openedAt: string
  closedAt?: string
  openingCash: number
  revenue: number
  soldOrderCount?: number
  closingCash?: number
  status: SalesShiftStatus
  openedByEmployeeId: string
  openedByEmployeeName: string
  closedByEmployeeId?: string
  closedByEmployeeName?: string
  openingNote: string
  closingNote?: string
}

export type SalesShiftPayload = {
  branchId: string
  openingCash: number
  openingNote: string
  openedByEmployeeId: string
}

export type CloseSalesShiftPayload = {
  closingCash: number
  closingNote: string
  closedByEmployeeId: string
}

export type PosPaymentMethod = "cash" | "bank_transfer"

export type CompletePosOrderPayload = {
  customerId?: string
  tableId?: string
  items: Array<{
    productId: string
    unitId: string
    quantity: number
    unitPrice: number
    vatRate: number
    note?: string
  }>
  subtotal: number
  taxAmount: number
  totalAmount: number
  paymentMethod: PosPaymentMethod
  cashReceived?: number
  bankAccountId?: string
  paymentCode?: string
}

export type CompletePosOrderResponse = {
  orderCode: string
  shift: SalesShift
}

export type SalesRoomListResponse = {
  data: SalesRoom[]
}

export type SalesTableListResponse = {
  data: SalesTable[]
}

export type SalesShiftListResponse = {
  data: SalesShift[]
}
