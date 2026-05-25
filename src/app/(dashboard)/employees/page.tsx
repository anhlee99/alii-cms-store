"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  SearchIcon,
  UserPlusIcon,
  XIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmployeeFormDialog } from "@/app/(dashboard)/employees/components/employee-form-dialog"
import {
  employeeRoleLabels,
  EmployeesDataTable,
} from "@/app/(dashboard)/employees/components/employees-data-table"
import { useEmployees } from "@/app/(dashboard)/employees/hooks/use-employees"
import { useFiles } from "@/app/(dashboard)/products/hooks/use-products"
import { normalizeError } from "@/lib/errors"
import { employeesService } from "@/services/modules/employees/employees.service"
import { swrKeys } from "@/services/swr-keys"
import type { EmployeeDto, EmployeePayload, EmployeeRole } from "@/types/employees"

export default function EmployeesPage() {
  const { mutate } = useSWRConfig()
  const { data: employeesData, isLoading } = useEmployees()
  const { data: filesData } = useFiles()
  const [query, setQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<EmployeeRole | "all">("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<EmployeeDto | null>(null)
  const [limit, setLimit] = useState(10)
  const [offset, setOffset] = useState(0)
  const employees = useMemo(() => employeesData?.data ?? [], [employeesData?.data])
  const files = filesData?.data ?? []
  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return employees.filter((employee) => {
      const matchesRole = roleFilter === "all" || employee.role === roleFilter
      const matchesName =
        !normalizedQuery || employee.name.toLowerCase().includes(normalizedQuery)

      return matchesRole && matchesName
    })
  }, [employees, query, roleFilter])
  const paginatedEmployees = filteredEmployees.slice(offset, offset + limit)
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < filteredEmployees.length

  function openCreateDialog() {
    setEditingEmployee(null)
    setDialogOpen(true)
  }

  function openEditDialog(employee: EmployeeDto) {
    setEditingEmployee(employee)
    setDialogOpen(true)
  }

  function resetFilters() {
    setQuery("")
    setRoleFilter("all")
    setOffset(0)
  }

  async function handleSubmit(payload: EmployeePayload) {
    try {
      if (editingEmployee) {
        await employeesService.updateEmployee(editingEmployee.id, payload)
        toast.success("Đã cập nhật nhân viên.")
      } else {
        await employeesService.createEmployee(payload)
        toast.success("Đã tạo nhân viên.")
      }

      await mutate(swrKeys.employees.list)
      setDialogOpen(false)
      setEditingEmployee(null)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Nhân viên</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý hồ sơ, tài khoản đăng nhập, role và file nhân viên.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tổng nhân viên</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {employees.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đang hoạt động</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {employees.filter((employee) => employee.status === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Role đang dùng</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {new Set(employees.map((employee) => employee.role)).size}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3 lg:flex-row lg:items-end lg:justify-between">
            <FieldGroup className="grid flex-1 gap-3 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="employee-search">Tìm tên nhân viên</FieldLabel>
                <div className="relative">
                  <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="employee-search"
                    className="pl-8"
                    placeholder="Nguyen Minh Anh"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setOffset(0)
                    }}
                  />
                </div>
              </Field>
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Select
                  value={roleFilter}
                  onValueChange={(value) => {
                    setRoleFilter(value as EmployeeRole | "all")
                    setOffset(0)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tất cả role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">Tất cả role</SelectItem>
                      {Object.entries(employeeRoleLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={resetFilters}>
                <XIcon data-icon="inline-start" />
                Xóa
              </Button>
              <Button onClick={openCreateDialog}>
                <UserPlusIcon data-icon="inline-start" />
                Tạo nhân viên
              </Button>
            </div>
          </div>

          <EmployeesDataTable
            employees={paginatedEmployees}
            loading={isLoading}
            onEdit={openEditDialog}
          />
        </CardContent>
        <CardFooter className="flex flex-col gap-3 md:flex-row md:justify-between">
          <div className="text-sm text-muted-foreground">
            Trang {currentPage}/{totalPages}, tổng {filteredEmployees.length} nhân viên
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[10, 20, 50].map((pageSize) => (
              <Button
                key={pageSize}
                type="button"
                variant={limit === pageSize ? "default" : "outline"}
                onClick={() => {
                  setLimit(pageSize)
                  setOffset(0)
                }}
              >
                {pageSize}
              </Button>
            ))}
            <Button
              type="button"
              variant="outline"
              disabled={!canGoPrevious}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Trước
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!canGoNext}
              onClick={() => setOffset(offset + limit)}
            >
              Sau
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <EmployeeFormDialog
        open={dialogOpen}
        employee={editingEmployee}
        files={files}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingEmployee(null)
          }
        }}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
