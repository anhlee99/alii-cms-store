import { z } from "zod/v4"

export const employeeFormSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên nhân viên."),
  phone: z.string().min(8, "Số điện thoại không hợp lệ."),
  thumbId: z.string(),
  gender: z.enum(["male", "female", "other"]),
  birthday: z.string().min(1, "Vui lòng chọn ngày sinh."),
  username: z.string().min(3, "Username cần ít nhất 3 ký tự."),
  password: z.string(),
  role: z.enum(["admin", "manager", "cashier", "warehouse", "staff"]),
  status: z.enum(["active", "inactive"]),
  fileIds: z.array(z.string()),
})

export const employeeSchema = z.object({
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

export const employeeListResponseSchema = z.object({
  data: z.array(employeeSchema),
})

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>
