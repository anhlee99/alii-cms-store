import { apiClient } from "@/services/api-client"
import type { FileAsset, FileListResponse } from "@/types/files"

const fakeFiles: FileAsset[] = [
  {
    id: "file_001",
    batch: "products",
    fileName: "tra-dao-cam-sa.jpg",
    fileSize: 238000,
    fileType: "image/jpeg",
    fileAlt: "Trà đào cam sả",
    ownId: "usr_sale_001",
    fullUrl:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80",
    createdAt: "2026-05-22T08:30:00.000Z",
  },
  {
    id: "file_002",
    batch: "products",
    fileName: "matcha-latte.jpg",
    fileSize: 194000,
    fileType: "image/jpeg",
    fileAlt: "Matcha latte",
    ownId: "usr_sale_001",
    fullUrl:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=500&q=80",
    createdAt: "2026-05-21T04:20:00.000Z",
  },
  {
    id: "file_003",
    batch: "products",
    fileName: "banh-mi-thit.jpg",
    fileSize: 321000,
    fileType: "image/jpeg",
    fileAlt: "Bánh mì thịt",
    ownId: "usr_sale_001",
    fullUrl:
      "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=500&q=80",
    createdAt: "2026-05-20T11:15:00.000Z",
  },
]

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export const filesService = {
  async listFiles(): Promise<FileListResponse> {
    if (shouldUseFakeApi()) {
      await wait(250)
      return { data: [...fakeFiles] }
    }

    const response = await apiClient.get<FileListResponse>("/files")
    return response.data
  },

  async uploadFile(file: File): Promise<FileAsset> {
    if (shouldUseFakeApi()) {
      await wait(450)

      const createdFile: FileAsset = {
        id: `file_${crypto.randomUUID()}`,
        batch: "products",
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || "application/octet-stream",
        fileAlt: file.name.replace(/\.[^.]+$/, ""),
        ownId: "usr_sale_001",
        fullUrl: URL.createObjectURL(file),
        createdAt: new Date().toISOString(),
      }

      fakeFiles.unshift(createdFile)
      return createdFile
    }

    const formData = new FormData()
    formData.append("file", file)
    formData.append("batch", "products")

    const response = await apiClient.post<FileAsset>("/files", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })

    return response.data
  },
}
