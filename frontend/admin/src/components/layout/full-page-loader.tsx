import { Loader2 } from "lucide-react"

/** Полноэкранный лоадер на время первичной проверки сессии (useMe) — единственное, что видно
 * при обновлении страницы до готовности роутинга, поэтому оформлен как отдельный экран, а не
 * просто текст. */
export function FullPageLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
      <span className="text-sm font-semibold tracking-tight text-muted-foreground">Rivalstron</span>
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
    </div>
  )
}
