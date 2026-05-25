import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function SellPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Bán hàng POS</CardTitle>
          <CardDescription>
            Luồng bán hàng barcode-first sẽ được phát triển ở bước tiếp theo.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Route này đã được bảo vệ bằng AuthGuard và không dùng server API.
        </CardContent>
      </Card>
    </main>
  )
}
