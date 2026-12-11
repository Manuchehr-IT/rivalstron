import { LayoutDashboard, Tag, Layers, Package, Settings, type LucideIcon } from "lucide-react"

export type SidebarNavigationItem = {
  title: string
  url: string
  icon: LucideIcon
}

export type SidebarNavigationGroup = {
  title: string
  items: SidebarNavigationItem[]
}

export const navigationGroups: SidebarNavigationGroup[] = [
  {
    title: "Управление",
    items: [
      { title: "Дашборд", url: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "Каталог",
    items: [
      { title: "Марки", url: "/brands", icon: Tag },
      { title: "Товары", url: "/products", icon: Package },
      { title: "Коллекции", url: "/collections", icon: Layers },
    ],
  },
  {
    title: "Сайт",
    items: [
      { title: "Настройки", url: "/settings", icon: Settings },
    ],
  },
]
