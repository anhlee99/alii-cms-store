"use client"

import {
  FileIcon,
  ImageIcon,
  Loader2Icon,
  SaveIcon,
  UserPlusIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import type {
  EmployeeDto,
  EmployeeGender,
  EmployeePayload,
  EmployeeRole,
  EmployeeStatus,
} from "@/types/employees"
import type { FileAsset } from "@/types/files"
import { FileManagerDialog } from "@/app/(dashboard)/products/components/file-manager-dialog"
import {
  employeeFormSchema,
  type EmployeeFormValues,
} from "@/app/(dashboard)/employees/schemas/employee-schema"

type EmployeeFormDialogProps = {
  open: boolean
  employee: EmployeeDto | null
  files: FileAsset[]
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: EmployeePayload) => Promise<void>
}

const roleOptions: Array<{ value: EmployeeRole; label: string }> = [
  { value: "admin", label: "Quản trị" },
  { value: "manager", label: "Quản lý" },
  { value: "cashier", label: "Thu ngân" },
  { value: "warehouse", label: "Kho" },
  { value: "staff", label: "Nhân viên" },
]

const genderOptions: Array<{ value: EmployeeGender; label: string }> = [
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
]

const statusOptions: Array<{ value: EmployeeStatus; label: string }> = [
  { value: "active", label: "Hoạt động" },
  { value: "inactive", label: "Tạm ngưng" },
]

function createDefaultValues(employee: EmployeeDto | null): EmployeeFormValues {
  return {
    name: employee?.name ?? "",
    phone: employee?.phone ?? "",
    thumbId: employee?.thumbId ?? "",
    gender: employee?.gender ?? "other",
    birthday: employee?.birthday ?? "",
    username: employee?.username ?? "",
    password: "",
    role: employee?.role ?? "staff",
    status: employee?.status ?? "active",
    fileIds: employee?.fileIds ?? [],
  }
}

function toPayload(values: EmployeeFormValues): EmployeePayload {
  return {
    name: values.name,
    phone: values.phone,
    thumbId: values.thumbId,
    gender: values.gender,
    birthday: values.birthday,
    username: values.username,
    password: values.password || undefined,
    role: values.role,
    status: values.status,
    fileIds: values.fileIds,
  }
}

export function EmployeeFormDialog({
  open,
  employee,
  files,
  onOpenChange,
  onSubmit,
}: EmployeeFormDialogProps) {
  const [filePickerMode, setFilePickerMode] = useState<"thumb" | "files" | null>(
    null,
  )
  const form = useForm<EmployeeFormValues>({
    resolver: zodFormResolver(employeeFormSchema),
    defaultValues: createDefaultValues(employee),
  })
  const thumbId = useWatch({ control: form.control, name: "thumbId" })
  const fileIds = useWatch({ control: form.control, name: "fileIds" })
  const role = useWatch({ control: form.control, name: "role" })
  const gender = useWatch({ control: form.control, name: "gender" })
  const status = useWatch({ control: form.control, name: "status" })
  const selectedThumb = useMemo(
    () => files.find((file) => file.id === thumbId) ?? null,
    [files, thumbId],
  )
  const selectedFiles = useMemo(
    () =>
      fileIds
        .map((id) => files.find((file) => file.id === id))
        .filter((file): file is FileAsset => Boolean(file)),
    [fileIds, files],
  )

  useEffect(() => {
    form.reset(createDefaultValues(employee))
  }, [employee, form, open])

  async function handleSubmit(values: EmployeeFormValues) {
    if (!employee && !values.password) {
      form.setError("password", {
        message: "Vui lòng nhập mật khẩu khi tạo nhân viên.",
      })
      return
    }

    await onSubmit(toPayload(values))
    form.reset(createDefaultValues(null))
  }

  function handleFileConfirm(selectedFilesFromManager: FileAsset[]) {
    if (filePickerMode === "thumb") {
      form.setValue("thumbId", selectedFilesFromManager[0]?.id ?? "", {
        shouldDirty: true,
        shouldValidate: true,
      })
    }

    if (filePickerMode === "files") {
      form.setValue(
        "fileIds",
        selectedFilesFromManager.map((file) => file.id),
        {
          shouldDirty: true,
          shouldValidate: true,
        },
      )
    }
  }

  const isSubmitting = form.formState.isSubmitting
  const dialogTitle = employee ? "Chỉnh sửa nhân viên" : "Tạo nhân viên"

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              Quản lý thông tin nhân viên, tài khoản đăng nhập và hồ sơ đính kèm.
            </DialogDescription>
          </DialogHeader>

          <form
            id="employee-form"
            className="grid min-h-0 flex-1 gap-5 overflow-auto pr-1 lg:grid-cols-[1.1fr_0.9fr]"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FieldGroup>
              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <Field data-invalid={!!form.formState.errors.name}>
                    <FieldLabel htmlFor="employee-name">Tên nhân viên</FieldLabel>
                    <Input
                      id="employee-name"
                      placeholder="Ví dụ: Nguyen Minh Anh"
                      aria-invalid={!!form.formState.errors.name}
                      {...form.register("name")}
                    />
                    <FieldError errors={[form.formState.errors.name]} />
                  </Field>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field data-invalid={!!form.formState.errors.phone}>
                      <FieldLabel htmlFor="employee-phone">Số điện thoại</FieldLabel>
                      <Input
                        id="employee-phone"
                        inputMode="tel"
                        placeholder="090..."
                        aria-invalid={!!form.formState.errors.phone}
                        {...form.register("phone")}
                      />
                      <FieldError errors={[form.formState.errors.phone]} />
                    </Field>
                    <Field data-invalid={!!form.formState.errors.birthday}>
                      <FieldLabel htmlFor="employee-birthday">Ngày sinh</FieldLabel>
                      <Input
                        id="employee-birthday"
                        type="date"
                        aria-invalid={!!form.formState.errors.birthday}
                        {...form.register("birthday")}
                      />
                      <FieldError errors={[form.formState.errors.birthday]} />
                    </Field>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <Field>
                      <FieldLabel>Giới tính</FieldLabel>
                      <Select
                        value={gender}
                        onValueChange={(value) =>
                          form.setValue("gender", value as EmployeeGender, {
                            shouldDirty: true,
                          })
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn giới tính" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {genderOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel>Role</FieldLabel>
                      <Select
                        value={role}
                        onValueChange={(value) =>
                          form.setValue("role", value as EmployeeRole, {
                            shouldDirty: true,
                          })
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {roleOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field>
                      <FieldLabel>Trạng thái</FieldLabel>
                      <Select
                        value={status}
                        onValueChange={(value) =>
                          form.setValue("status", value as EmployeeStatus, {
                            shouldDirty: true,
                          })
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {statusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </FieldGroup>
              </div>

              <div className="rounded-lg border p-4">
                <FieldGroup>
                  <Field data-invalid={!!form.formState.errors.username}>
                    <FieldLabel htmlFor="employee-username">Username</FieldLabel>
                    <Input
                      id="employee-username"
                      placeholder="minhanh"
                      aria-invalid={!!form.formState.errors.username}
                      {...form.register("username")}
                    />
                    <FieldError errors={[form.formState.errors.username]} />
                  </Field>
                  <Field data-invalid={!!form.formState.errors.password}>
                    <FieldLabel htmlFor="employee-password">Mật khẩu</FieldLabel>
                    <Input
                      id="employee-password"
                      type="password"
                      placeholder={
                        employee ? "Để trống nếu không đổi mật khẩu" : "Nhập mật khẩu"
                      }
                      aria-invalid={!!form.formState.errors.password}
                      {...form.register("password")}
                    />
                    <FieldError errors={[form.formState.errors.password]} />
                  </Field>
                </FieldGroup>
              </div>
            </FieldGroup>

            <FieldGroup>
              <Field>
                <FieldLabel>Ảnh đại diện</FieldLabel>
                <div className="rounded-lg border bg-muted/30 p-3">
                  {selectedThumb ? (
                    <div className="relative flex gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedThumb.fullUrl}
                        alt={selectedThumb.fileAlt}
                        className="size-20 rounded-md object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1 pr-8">
                        <span className="truncate font-medium">
                          {selectedThumb.fileName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          File đã chọn từ File Manager
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="absolute right-0 top-0"
                        onClick={() =>
                          form.setValue("thumbId", "", {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        <XIcon />
                        <span className="sr-only">Bỏ ảnh đại diện</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <ImageIcon />
                      <span>Chưa chọn ảnh đại diện.</span>
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={() => setFilePickerMode("thumb")}
                  >
                    Chọn từ File Manager
                  </Button>
                </div>
              </Field>

              <Field>
                <FieldLabel>Hồ sơ đính kèm</FieldLabel>
                <div className="rounded-lg border bg-muted/30 p-3">
                  {selectedFiles.length ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedFiles.map((file) => (
                        <Badge key={file.id} variant="outline">
                          <FileIcon data-icon="inline-start" />
                          {file.fileName}
                          <button
                            type="button"
                            aria-label={`Bỏ ${file.fileName}`}
                            onClick={() =>
                              form.setValue(
                                "fileIds",
                                fileIds.filter((id) => id !== file.id),
                                { shouldDirty: true },
                              )
                            }
                          >
                            <XIcon />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <FileIcon />
                      <span>Chưa chọn hồ sơ đính kèm.</span>
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={() => setFilePickerMode("files")}
                  >
                    Chọn hồ sơ
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" form="employee-form" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : employee ? (
                <SaveIcon data-icon="inline-start" />
              ) : (
                <UserPlusIcon data-icon="inline-start" />
              )}
              {employee ? "Lưu thay đổi" : "Tạo nhân viên"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FileManagerDialog
        key={`${filePickerMode}-${filePickerMode === "files" ? fileIds.join(",") : thumbId}`}
        open={filePickerMode !== null}
        title={filePickerMode === "files" ? "Chọn hồ sơ" : "Chọn ảnh đại diện"}
        multiple={filePickerMode === "files"}
        uploadAccept={
          filePickerMode === "files" ? "image/*,.pdf,.doc,.docx" : "image/*"
        }
        selectableFileTypes={
          filePickerMode === "files"
            ? [
                "image/*",
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".pdf",
                ".doc",
                ".docx",
              ]
            : ["image/*"]
        }
        selectedIds={filePickerMode === "files" ? fileIds : thumbId ? [thumbId] : []}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setFilePickerMode(null)
          }
        }}
        onConfirm={handleFileConfirm}
      />
    </>
  )
}
