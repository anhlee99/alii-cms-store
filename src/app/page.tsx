"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { routes } from "@/constants/routes"
import { useSessionStore } from "@/store/use-session-store"

export default function HomePage() {
  const router = useRouter()
  const token = useSessionStore((state) => state.accessToken)
  const hasHydrated = useSessionStore((state) => state.hasHydrated)

  useEffect(() => {
    if (!hasHydrated) return

    router.replace(token ? routes.dashboard : routes.login)
  }, [hasHydrated, router, token])

  return (
    <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
      Đang mở Alii POS...
    </div>
  )
}
