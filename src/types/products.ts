import type { FileAsset } from "@/types/files"

export type ProductStatus = "active" | "draft" | "inactive"

export type ProductCategory = {
  id: string
  name: string
  parentId: string | null
  status: "active" | "inactive"
}

export type ProductCategoryPayload = Omit<ProductCategory, "id">

export type ProductVariant = {
  id: string
  productId: string
  name: string
  skuCode: string
  thumbId: string
  galleryIds: string[]
  barcode: string
  retailPrice: number
  macCost: number
  units: ProductVariantUnit[]
  ingredients: ProductIngredient[]
}

export type ProductVariantUnit = {
  id: string
  variantId: string
  unitName: string
  isBase: boolean
  convertRate: number
  retailPrice: number
}

export type ProductIngredient = {
  id: string
  variantId: string
  ingredientProductId: string
  ingredientProductName: string
  variantUnitId: string
  unitName: string
  quantity: number
}

export type ProductDto = {
  id: string
  name: string
  vatRate: number
  thumbId: string
  galleryIds: string[]
  shortDescription: string
  longDescription: string
  categoryIds: string[]
  status: ProductStatus
  createdAt: string
  variant: ProductVariant
  thumb?: FileAsset | null
  gallery?: FileAsset[]
  categories?: ProductCategory[]
}

export type ProductPayload = {
  name: string
  vatRate: number
  thumbId: string
  galleryIds: string[]
  shortDescription: string
  longDescription: string
  categoryIds: string[]
  status: ProductStatus
  variant: {
    name: string
    skuCode: string
    thumbId: string
    galleryIds: string[]
    barcode: string
    retailPrice: number
    macCost: number
    units: Array<{
      unitName: string
      isBase: boolean
      convertRate: number
      retailPrice: number
    }>
    ingredients: Array<{
      ingredientProductId: string
      variantUnitId: string
      quantity: number
    }>
  }
}

export type ProductListResponse = {
  data: ProductDto[]
}

export type ProductCategoryListResponse = {
  data: ProductCategory[]
}
