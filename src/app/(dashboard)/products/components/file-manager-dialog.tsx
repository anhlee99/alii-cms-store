"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  FileIcon,
  ImageIcon,
  Loader2Icon,
  UploadIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { normalizeError } from "@/lib/errors"
import { cn } from "@/lib/utils"
import { filesService } from "@/services/modules/files/files.service"
import { swrKeys } from "@/services/swr-keys"
import type { FileAsset } from "@/types/files"
import { useFiles } from "@/app/(dashboard)/products/hooks/use-products"

type FileManagerDialogProps = {
  open: boolean
  title: string
  multiple?: boolean
  uploadAccept?: string
  selectableFileTypes?: string[]
  selectedIds: string[]
  onOpenChange: (open: boolean) => void
  onConfirm: (files: FileAsset[]) => void
}

type PendingUpload = {
  id: string
  fileName: string
  fileSize: number
  fileType: string
}

function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} B`
  }

  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} KB`
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

function matchesFileType(file: Pick<FileAsset, "fileName" | "fileType">, fileTypes?: string[]) {
  if (!fileTypes?.length) {
    return true
  }

  const normalizedFileName = file.fileName.toLowerCase()
  const normalizedFileType = file.fileType.toLowerCase()

  return fileTypes.some((fileType) => {
    const normalized = fileType.trim().toLowerCase()

    if (!normalized) {
      return false
    }

    if (normalized.endsWith("/*")) {
      return normalizedFileType.startsWith(normalized.replace("*", ""))
    }

    if (normalized.startsWith(".")) {
      return normalizedFileName.endsWith(normalized)
    }

    if (!normalized.includes("/")) {
      return normalizedFileName.endsWith(`.${normalized}`)
    }

    return normalizedFileType === normalized
  })
}

export function FileManagerDialog({
  open,
  title,
  multiple = false,
  uploadAccept,
  selectableFileTypes,
  selectedIds,
  onOpenChange,
  onConfirm,
}: FileManagerDialogProps) {
  const { mutate } = useSWRConfig()
  const { data, isLoading } = useFiles()
  const [activeIds, setActiveIds] = useState(selectedIds)
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([])
  const [limit, setLimit] = useState(9)
  const [offset, setOffset] = useState(0)
  const selectableFiles = useMemo(
    () => (data?.data ?? []).filter((file) => matchesFileType(file, selectableFileTypes)),
    [data?.data, selectableFileTypes],
  )
  const totalItems = pendingUploads.length + selectableFiles.length
  const paginatedPendingUploads = pendingUploads.slice(offset, offset + limit)
  const fileStartIndex = Math.max(0, offset - pendingUploads.length)
  const fileSlots = Math.max(0, limit - paginatedPendingUploads.length)
  const paginatedFiles = selectableFiles.slice(
    fileStartIndex,
    fileStartIndex + fileSlots,
  )
  const totalPages = Math.max(1, Math.ceil(totalItems / limit))
  const currentPage = Math.floor(offset / limit) + 1
  const canGoPrevious = offset > 0
  const canGoNext = offset + limit < totalItems
  const uploading = pendingUploads.length > 0

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setActiveIds(selectedIds)
      setOffset(0)
      setPendingUploads([])
    }

    onOpenChange(nextOpen)
  }

  function toggleFile(fileId: string) {
    setActiveIds((current) => {
      if (!multiple) {
        return [fileId]
      }

      return current.includes(fileId)
        ? current.filter((id) => id !== fileId)
        : [...current, fileId]
    })
  }

  async function handleUpload(files: FileList | null) {
    const uploadFiles = Array.from(files ?? [])

    if (!uploadFiles.length) {
      return
    }

    const nextPendingUploads = uploadFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || "application/octet-stream",
    }))

    try {
      setPendingUploads(nextPendingUploads)
      setOffset(0)
      const uploadedFiles = await Promise.all(
        uploadFiles.map((file) => filesService.uploadFile(file)),
      )
      await mutate(swrKeys.files.list)
      setActiveIds((current) =>
        multiple
          ? [
              ...uploadedFiles.map((file) => file.id),
              ...current.filter(
                (id) => !uploadedFiles.some((file) => file.id === id),
              ),
            ]
          : [uploadedFiles[0]?.id ?? ""].filter(Boolean),
      )
      toast.success(`Đã upload ${uploadedFiles.length} file vào File Manager.`)
    } catch (error) {
      toast.error(normalizeError(error).message)
    } finally {
      setPendingUploads([])
    }
  }

  function handleConfirm() {
    const files = activeIds
      .map((id) => data?.data.find((file) => file.id === id))
      .filter((file): file is FileAsset => Boolean(file))
    onConfirm(multiple ? files : files.slice(0, 1))
    handleDialogOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Upload file tại đây rồi chọn file đã có để gắn vào dữ liệu hiện tại.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 p-5 text-center text-sm text-muted-foreground">
            <UploadIcon />
            <span>
              {uploading
                ? "Đang upload..."
                : "Chọn một hoặc nhiều file để upload vào File Manager"}
            </span>
            <Input
              type="file"
              accept={uploadAccept}
              multiple
              className="sr-only"
              disabled={uploading}
              onChange={(event) => handleUpload(event.target.files)}
            />
          </label>

          <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedPendingUploads.map((file) => (
              <div
                key={file.id}
                className="relative flex flex-col overflow-hidden rounded-lg border bg-background text-left opacity-70"
              >
                <div className="flex aspect-video items-center justify-center bg-muted">
                  {file.fileType.startsWith("image/") ? (
                    <ImageIcon className="text-muted-foreground" />
                  ) : (
                    <FileIcon className="text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-col gap-1 p-3">
                  <span className="truncate font-medium">{file.fileName}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatFileSize(file.fileSize)} · Đang upload
                  </span>
                </div>
                <span className="absolute right-2 top-2 rounded-full bg-background/90 p-1 text-muted-foreground">
                  <Loader2Icon className="animate-spin" />
                </span>
              </div>
            ))}
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-40 w-full" />
                ))
              : paginatedFiles.map((file) => {
                  const selected = activeIds.includes(file.id)

                  return (
                    <button
                      key={file.id}
                      type="button"
                      className={cn(
                        "relative flex flex-col overflow-hidden rounded-lg border bg-background text-left transition-colors hover:bg-muted/40",
                        selected && "border-primary ring-2 ring-ring/40",
                      )}
                      onClick={() => toggleFile(file.id)}
                    >
                      <div className="flex aspect-video items-center justify-center bg-muted">
                        {file.fileType.startsWith("image/") ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={file.fullUrl}
                            alt={file.fileAlt}
                            className="size-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex flex-col gap-1 p-3">
                        <span className="truncate font-medium">{file.fileName}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(file.fileSize)}
                        </span>
                      </div>
                      {selected ? (
                        <span className="absolute right-2 top-2 rounded-full bg-primary p-1 text-primary-foreground">
                          <CheckIcon />
                        </span>
                      ) : null}
                    </button>
                  )
                })}
            {!isLoading && totalItems === 0 ? (
              <div className="col-span-full rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                Chưa có file phù hợp với định dạng được phép chọn.
              </div>
            ) : null}
          </div>
        </div>

        <DialogFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="text-sm text-muted-foreground">
              Trang {currentPage}/{totalPages}, tổng {totalItems} file
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[9, 18, 36].map((pageSize) => (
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
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleDialogOpenChange(false)}>
              Hủy
            </Button>
            <Button type="button" onClick={handleConfirm}>
              Chọn file
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
