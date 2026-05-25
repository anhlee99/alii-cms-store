export type OrderPaymentStatus = "paid" | "unpaid" | "processing" | "failed"

export type OrderDto = {
  orderId: string
  orderCode: string
  customerName: string
  customerPhone: string
  cashierName: string
  subtotal: number
  discountAmount: number
  vatAmount: number
  totalAmount: number
  paymentStatus: OrderPaymentStatus
  createdAt: string
}

export type OrderFilters = {
  createdAtFrom: string
  createdAtTo: string
  orderCode: string
  customerPhone: string
}

export type OrderListParams = OrderFilters & {
  limit: number
  offset: number
}

export type OrderListResponse = {
  data: OrderDto[]
  pagination: {
    limit: number
    offset: number
    totalRecord: number
  }
}
