'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { routes } from '@/constants/routes'
import { useSessionStore } from '@/store/use-session-store'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const token = useSessionStore((s) => s.accessToken)
  const hasHydrated = useSessionStore((s) => s.hasHydrated)

  useEffect(() => {
    if (hasHydrated && !token) {
      router.replace(routes.login)
    }
  }, [hasHydrated, token, router])

  if (!hasHydrated || !token) return null

  return children
}
