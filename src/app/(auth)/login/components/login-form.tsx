"use client"

import { Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { routes } from "@/constants/routes"
import { normalizeError } from "@/lib/errors"
import { zodFormResolver } from "@/lib/forms/zod-form-resolver"
import { cn } from "@/lib/utils"
import { authService } from "@/services/modules/auth/auth.service"
import { useSessionStore } from "@/store/use-session-store"
import {
  loginSchema,
  type LoginFormValues,
} from "@/app/(auth)/login/schemas/login-schema"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const accessToken = useSessionStore((state) => state.accessToken)
  const hasHydrated = useSessionStore((state) => state.hasHydrated)
  const setSession = useSessionStore((state) => state.setSession)
  const form = useForm<LoginFormValues>({
    resolver: zodFormResolver(loginSchema),
    defaultValues: {
      email: "demo@alii.pos",
      password: "password123",
    },
  })

  useEffect(() => {
    if (hasHydrated && accessToken) {
      router.replace(routes.dashboard)
    }
  }, [accessToken, hasHydrated, router])

  async function onSubmit(values: LoginFormValues) {
    try {
      const session = await authService.login(values)
      setSession(session.accessToken, session.user)
      toast.success("Đăng nhập thành công.")
      router.replace(routes.dashboard)
    } catch (error) {
      toast.error(normalizeError(error).message)
    }
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Đăng nhập Alii POS</CardTitle>
          <CardDescription>
            Sử dụng tài khoản nhân viên để vào dashboard bán hàng.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field data-invalid={!!form.formState.errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="demo@alii.pos"
                  autoComplete="email"
                  aria-invalid={!!form.formState.errors.email}
                  disabled={isSubmitting}
                  {...form.register("email")}
                  required
                />
                <FieldError errors={[form.formState.errors.email]} />
              </Field>
              <Field data-invalid={!!form.formState.errors.password}>
                <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={!!form.formState.errors.password}
                  disabled={isSubmitting}
                  {...form.register("password")}
                  required
                />
                <FieldError errors={[form.formState.errors.password]} />
              </Field>
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2Icon data-icon="inline-start" className="animate-spin" />
                  ) : null}
                  Đăng nhập
                </Button>
                <FieldDescription className="text-center">
                  API thật chưa cấu hình nên form đang dùng fake response trong service.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
