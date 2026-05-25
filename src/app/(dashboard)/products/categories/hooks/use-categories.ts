"use client"

import useSWR from "swr"

import { categoryListResponseSchema } from "@/app/(dashboard)/products/categories/schemas/category-schema"
import { productsService } from "@/services/modules/products/products.service"
import { swrKeys } from "@/services/swr-keys"

export function useCategories() {
  return useSWR(swrKeys.products.categories, async () => {
    const response = await productsService.listCategories()
    return categoryListResponseSchema.parse(response)
  })
}
