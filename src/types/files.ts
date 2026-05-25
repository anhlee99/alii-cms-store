export type FileAsset = {
  id: string
  batch: string
  fileName: string
  fileSize: number
  fileType: string
  fileAlt: string
  ownId: string
  fullUrl: string
  createdAt: string
}

export type FileListResponse = {
  data: FileAsset[]
}
