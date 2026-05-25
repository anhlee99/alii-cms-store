import { DashboardOverview } from "@/app/(dashboard)/dashboard/components/dashboard-overview"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Tổng quan</h1>
        <p className="text-sm text-muted-foreground">
          Theo dõi hiệu quả bán hàng, thanh toán và vận hành cửa hàng theo thời gian.
        </p>
      </div>
      <DashboardOverview />
    </div>
  )
}
