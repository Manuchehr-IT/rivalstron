import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useTheme } from "@/app/theme-provider"
import { cn } from "@/lib/utils"

type AppHeaderProps = {
  scrolled: boolean
}

export function AppHeader({ scrolled }: AppHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme()

  const headerClass = cn(
    "absolute inset-x-0 top-0 z-30 h-16",
    scrolled
      ? "bg-background/70 backdrop-blur-lg shadow-sm"
      : "bg-background"
  )

  return (
    <header className={headerClass}>
      <div className="relative flex h-full items-center gap-3 p-4 sm:gap-4">
        <SidebarTrigger variant="outline" />
        <div className="h-6 w-px shrink-0 self-center bg-border" />

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            title={resolvedTheme === "dark" ? "Светлая тема" : "Тёмная тема"}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            {resolvedTheme === "dark" ? <Moon /> : <Sun />}
          </Button>
        </div>
      </div>
    </header>
  )
}
