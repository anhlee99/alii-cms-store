import { AuthGuard } from "@/contexts/auth-guard"

export default function PosLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>
}
