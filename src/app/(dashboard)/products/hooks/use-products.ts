"use client"

import useSWR from "swr"

import {
  fileListResponseSchema,
  productCategoryListResponseSchema,
  productListResponseSchema,
} from "@/app/(dashboard)/products/schemas/product-schema"
import { filesService } from "@/services/modules/files/files.service"
import { productsService } from "@/services/modules/products/products.service"
import { swrKeys } from "@/services/swr-keys"

export function useProducts() {
  return useSWR(swrKeys.products.list, async () => {
    const response = await productsService.listProducts()
    return productListResponseSchema.parse(response)
  })
}

export function useProductCategories() {
  return useSWR(swrKeys.products.categories, async () => {
    const response = await productsService.listCategories()
    return productCategoryListResponseSchema.parse(response)
  })
}

export function useFiles() {
  return useSWR(swrKeys.files.list, async () => {
    const response = await filesService.listFiles()
    return fileListResponseSchema.parse(response)
  })
}
