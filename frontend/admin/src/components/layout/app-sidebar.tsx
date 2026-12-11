import { Link, useLocation } from "react-router-dom";
import { CircleUser, ChevronsUpDown, ExternalLink, LogOut, Monitor, Moon, Sun } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMe } from "@/hooks/auth/use-me";
import { useLogout } from "@/hooks/auth/use-logout";
import { navigationGroups } from "@/lib/sidebar-navigation";
import { useTheme, type Theme } from "@/app/theme-provider";

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Светлая", icon: Sun },
  { value: "dark", label: "Тёмная", icon: Moon },
  { value: "system", label: "Системная", icon: Monitor },
];

export function AppSidebar() {
  const { pathname } = useLocation();
  const me = useMe();
  const logout = useLogout();
  const { theme, setTheme } = useTheme();

  const username = me.data?.username ?? "—";

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* asChild — не кнопка (нет действия), но нужны collapse-зависимые классы
                SidebarMenuButton (size="lg" схлопывается ровно до size-8/p-0), иначе при
                сворачивании сайдбара иконка не пересчитывает позицию и съезжает. */}
            <SidebarMenuButton size="lg" asChild className="cursor-default hover:bg-transparent active:bg-transparent">
              <div>
                <img src="/logo.png" alt="" className="aspect-square size-8 rounded-lg object-cover" />
                <span className="truncate font-semibold tracking-tight">Rivalstron</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href={import.meta.env.VITE_SHOP_URL} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                <span>Открыть сайт</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="data-horizontal:w-auto mr-2" />

      <SidebarContent>
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url || pathname.startsWith(`${item.url}/`)}
                    >
                      <Link to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg">
                  {/* При схлопывании size="lg" обнуляет padding, и остаётся ровно 32px —
                      если первый элемент сам не 32px (как здесь, size-8), то голая 16px-иконка
                      осталась бы прижатой к левому краю этого квадрата, а не по центру. */}
                  <Avatar className="rounded-lg">
                    <AvatarFallback className="rounded-lg">
                      <CircleUser className="size-4" />
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate text-sm">{username}</span>
                  <ChevronsUpDown className="ml-auto shrink-0 opacity-50" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-[--radix-dropdown-menu-trigger-width] min-w-52">
                {THEME_OPTIONS.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => setTheme(option.value)}
                    className={theme === option.value ? "text-foreground" : "text-muted-foreground"}
                  >
                    <option.icon />
                    {option.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                  <LogOut />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
