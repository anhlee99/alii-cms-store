"use client"

import useSWR from "swr"

import { employeeListResponseSchema } from "@/app/(dashboard)/employees/schemas/employee-schema"
import { employeesService } from "@/services/modules/employees/employees.service"
import { swrKeys } from "@/services/swr-keys"
import type { EmployeeListResponse } from "@/types/employees"

export function useEmployees() {
  return useSWR(swrKeys.employees.list, async () => {
    const response = await employeesService.listEmployees()
    return employeeListResponseSchema.parse(response) as EmployeeListResponse
  })
}
