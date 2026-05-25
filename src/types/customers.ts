export type CustomerPaymentStatus = "paid" | "unpaid" | "processing" | "failed"

export type CustomerDto = {
  id: string
  name: string
  phone: string
  birthday: string
  note: string
  createdAt: string
  orderCount: number
  totalSpent: number
  lastUsedAt: string | null
}

export type CustomerPayload = {
  name: string
  phone: string
  birthday: string
  note: string
}

export type CustomerOrderDto = {
  orderId: string
  orderCode: string
  paymentStatus: CustomerPaymentStatus
  totalAmount: number
  createdAt: string
}

export type CustomerPagination = {
  limit: number
  offset: number
  totalRecord: number
}

export type CustomerListParams = {
  limit: number
  offset: number
}

export type CustomerListResponse = {
  data: CustomerDto[]
  pagination: CustomerPagination
}

export type CustomerDetailResponse = {
  data: CustomerDto
  orders: CustomerOrderDto[]
  pagination: CustomerPagination
}
