import { apiClient } from './api-client'

export async function fetcher<T>(url: string): Promise<T> {
  const res = await apiClient.get<T>(url)
  return res.data
}