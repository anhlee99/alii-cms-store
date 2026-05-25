'use client'

import { SWRProvider } from '@/lib/swr-config'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <SWRProvider>
        {children}
        <Toaster position="top-right"/>
      </SWRProvider>
    </TooltipProvider>
  )
}
