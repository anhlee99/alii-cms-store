import type { FileAsset } from "@/types/files"

export type EmployeeRole = "admin" | "manager" | "cashier" | "warehouse" | "staff"

export type EmployeeStatus = "active" | "inactive"

export type EmployeeGender = "male" | "female" | "other"

export type EmployeeDto = {
  id: string
  name: string
  phone: string
  thumbId: string
  gender: EmployeeGender
  birthday: string
  username: string
  role: EmployeeRole
  status: EmployeeStatus
  fileIds: string[]
  createdAt: string
  thumb?: FileAsset | null
  files?: FileAsset[]
}

export type EmployeePayload = {
  name: string
  phone: string
  thumbId: string
  gender: EmployeeGender
  birthday: string
  username: string
  password?: string
  role: EmployeeRole
  status: EmployeeStatus
  fileIds: string[]
}

export type EmployeeListResponse = {
  data: EmployeeDto[]
}
