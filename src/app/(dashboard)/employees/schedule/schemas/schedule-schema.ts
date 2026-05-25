import { z } from "zod/v4"

export const scheduleEventFormSchema = z.object({
  employeeId: z.string().min(1, "Vui lòng chọn nhân viên."),
  branchId: z.string().min(1, "Vui lòng chọn cửa hàng/kho."),
  startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
  startTime: z.string(),
  endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc."),
  endTime: z.string(),
  repeatWeekly: z.boolean(),
  repeatMonthly: z.boolean(),
  color: z.enum(["sky", "amber", "violet", "rose", "emerald", "orange"]),
})

export const scheduleEventSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employeeName: z.string(),
  employeeRole: z.string(),
  employeeThumbUrl: z.string().optional(),
  employeeThumbAlt: z.string().optional(),
  branchId: z.string(),
  branchName: z.string(),
  startAt: z.string(),
  endAt: z.string(),
  allDay: z.boolean(),
  color: z.enum(["sky", "amber", "violet", "rose", "emerald", "orange"]),
  createdAt: z.string(),
})

export const scheduleEventListResponseSchema = z.object({
  data: z.array(scheduleEventSchema),
})

export type ScheduleEventFormValues = z.infer<typeof scheduleEventFormSchema>
