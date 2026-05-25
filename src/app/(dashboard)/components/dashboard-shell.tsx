"use client"

import {
  BadgeDollarSignIcon,
  BoxesIcon,
  Building2Icon,
  CalendarDaysIcon,
  ChevronRightIcon,
  ClipboardPlusIcon,
  ClipboardListIcon,
  Clock3Icon,
  ContactIcon,
  LandmarkIcon,
  LayersIcon,
  LayoutDashboardIcon,
  ListIcon,
  LogOutIcon,
  PackageIcon,
  PrinterIcon,
  SettingsIcon,
  StoreIcon,
  Table2Icon,
  TagsIcon,
  UtensilsCrossedIcon,
  UsersIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { routes } from "@/constants/routes"
import { normalizeError } from "@/lib/errors"
import { authService } from "@/services/modules/auth/auth.service"
import { useSessionStore } from "@/store/use-session-store"

type NavigationLeaf = {
  title: string
  href: string
  icon: React.ElementType
}

type NavigationParent = {
  title: string
  icon: React.ElementType
  children: NavigationLeaf[]
}

type NavigationItem = NavigationLeaf | NavigationParent

const activeMenuIndicatorClass =
  "relative transition-[background-color,color,transform] duration-200 before:absolute before:left-0 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2 before:scale-y-0 before:rounded-full before:bg-sidebar-primary before:opacity-0 before:transition-all before:duration-200 data-active:translate-x-0.5 data-active:before:scale-y-100 data-active:before:opacity-100"

const navigationItems: NavigationItem[] = [
  {
    title: "Tổng quan",
    href: routes.dashboard,
    icon: LayoutDashboardIcon,
  },
  {
    title: "Đơn hàng",
    href: routes.orders,
    icon: ClipboardListIcon,
  },
  {
    title: "Khách hàng",
    href: routes.customers,
    icon: ContactIcon,
  },
  {
    title: "Sản phẩm",
    icon: PackageIcon,
    children: [
      {
        title: "Sản phẩm",
        href: routes.products,
        icon: PackageIcon,
      },
      {
        title: "Danh mục",
        href: routes.productCategories,
        icon: TagsIcon,
      },
    ],
  },
  {
    title: "Cửa hàng/kho",
    href: routes.branches,
    icon: Building2Icon,
  },
  {
    title: "Điểm bán hàng",
    icon: StoreIcon,
    children: [
      {
        title: "Phòng/lầu",
        href: routes.salesRooms,
        icon: LayersIcon,
      },
      {
        title: "Bàn",
        href: routes.salesTables,
        icon: Table2Icon,
      },
      {
        title: "Ca làm",
        href: routes.salesShifts,
        icon: Clock3Icon,
      },
    ],
  },
  {
    title: "Tồn kho",
    icon: BoxesIcon,
    children: [
      {
        title: "Danh sách tồn kho",
        href: routes.inventory,
        icon: ListIcon,
      },
      {
        title: "Phiếu kho",
        href: routes.inventoryVouchers,
        icon: ClipboardPlusIcon,
      },
    ],
  },
  {
    title: "Nhân viên",
    icon: UsersIcon,
    children: [
      {
        title: "Danh sách",
        href: routes.employees,
        icon: ListIcon,
      },
      {
        title: "Lịch làm việc",
        href: routes.employeeSchedule,
        icon: CalendarDaysIcon,
      },
    ],
  },
  // {
  //   title: "Bán hàng",
  //   href: routes.sell,
  //   icon: BadgeDollarSignIcon,
  // },
  {
    title: "Cài đặt",
    icon: SettingsIcon,
    children: [
      {
        title: "Cấu hình menu tại bàn",
        href: routes.settingsTableMenus,
        icon: UtensilsCrossedIcon,
      },
      {
        title: "Tài khoản ngân hàng",
        href: routes.settingsBankAccounts,
        icon: LandmarkIcon,
      },
      {
        title: "Cấu hình in",
        href: routes.settingsPrinting,
        icon: PrinterIcon,
      },
    ],
  },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useSessionStore((state) => state.user)
  const clearSession = useSessionStore((state) => state.clearSession)
  const [collapsedParents, setCollapsedParents] = useState<string[]>([])

  function toggleParent(title: string) {
    setCollapsedParents((current) =>
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title],
    )
  }

  async function handleLogout() {
    try {
      await authService.logout()
      toast.success("Đã đăng xuất.")
    } catch (error) {
      toast.error(normalizeError(error).message)
    } finally {
      clearSession()
      router.replace(routes.login)
    }
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild size="lg" tooltip="Alii POS">
                <Link href={routes.dashboard}>
                  <BadgeDollarSignIcon />
                  <span>Alii POS</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    {"children" in item ? (
                      (() => {
                        const active = item.children.some(
                          (child) => pathname === child.href,
                        )
                        const expanded = !collapsedParents.includes(item.title)

                        return (
                          <>
                        <SidebarMenuButton
                          type="button"
                          aria-expanded={expanded}
                          isActive={active}
                          tooltip={item.title}
                          className={activeMenuIndicatorClass}
                          onClick={() => toggleParent(item.title)}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                          <ChevronRightIcon className="ml-auto transition-transform group-data-[collapsible=icon]:hidden data-[expanded=true]:rotate-90" data-expanded={expanded} />
                        </SidebarMenuButton>
                        {expanded ? (
                          <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.href}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={pathname === child.href}
                                className={activeMenuIndicatorClass}
                              >
                                <Link href={child.href}>
                                  <child.icon />
                                  <span>{child.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                          </SidebarMenuSub>
                        ) : null}
                          </>
                        )
                      })()
                    ) : (
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={item.title}
                        className={activeMenuIndicatorClass}
                      >
                        <Link href={item.href}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <div>
                  <UsersIcon />
                  <span>{user?.name ?? "Nhân viên POS"}</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <Button variant="outline" onClick={handleLogout}>
            <LogOutIcon data-icon="inline-start" />
            Đăng xuất
          </Button>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur md:px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-medium">Dashboard</span>
            <span className="truncate text-xs text-muted-foreground">
              Keyboard-first POS workspace
            </span>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
