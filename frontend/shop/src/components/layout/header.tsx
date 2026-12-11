import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, NavLink, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { settingsApi } from "@/api/settings"
import { cn } from "@/lib/utils"
import { NAV_ITEMS, SITE_NAME, type NavItem, formatPhoneDisplay, toPhoneHref } from "@/lib/site-info"

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })
  const location = useLocation()

  const closeMenu = () => setMenuOpen(false)

  /** У "Продукты" активность должна сохраняться и на /brands/:id, и на /products/:id —
   * встроенного префиксного match у NavLink (по его собственному to) для этого недостаточно. */
  const isNavItemActive = (item: NavItem) => {
    const prefixes = item.matchPrefixes ?? [item.to]
    if (item.to === "/") return location.pathname === "/"
    return prefixes.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`))
  }

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-background from-60% to-transparent px-3.5 pb-1.5 pt-3.5 sm:px-5">
      <div className="mx-auto max-w-[1240px] rounded-full bg-white py-2 pl-4 pr-2.5 shadow-[0_10px_30px_-18px_rgba(36,31,28,0.35)]">
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={closeMenu}>
            <img src="/logo.png" alt="" className="size-[38px] shrink-0 rounded-full object-cover" />
            <span className="whitespace-nowrap font-heading text-xl font-semibold tracking-tight">{SITE_NAME}</span>
          </Link>

          {/* Десктоп: навигация + телефон */}
          <div className="hidden min-w-0 flex-1 items-center justify-end gap-1.5 md:flex">
            <nav className="flex flex-wrap items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={cn(
                    "rounded-full px-4.5 py-3 text-[15px] font-semibold text-muted-foreground transition-colors hover:bg-muted",
                    isNavItemActive(item) && "bg-muted text-foreground"
                  )}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            {settings.data && (
              <a
                href={toPhoneHref(settings.data.phone)}
                className="ml-1.5 whitespace-nowrap rounded-full bg-foreground px-5.5 py-3.5 text-[15px] font-semibold text-background transition-colors hover:bg-accent"
              >
                {formatPhoneDisplay(settings.data.phone)}
              </a>
            )}
          </div>

          {/* Мобильный бургер */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            className="ml-auto grid size-11 shrink-0 place-items-center rounded-full bg-muted md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Мобильное меню */}
      <div
        className="mx-auto grid max-w-[1240px] transition-[grid-template-rows] duration-[420ms] ease-[cubic-bezier(.2,.8,.2,1)] md:hidden"
        style={{ gridTemplateRows: menuOpen ? "1fr" : "0fr" }}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              "pt-2 transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(.2,.8,.2,1)]",
              menuOpen ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
            )}
          >
            <div className="flex flex-col gap-0.5 rounded-[28px] bg-white p-2.5 shadow-[0_14px_34px_-20px_rgba(36,31,28,0.4)]">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={closeMenu}
                  className={cn(
                    "rounded-[20px] px-4.5 py-4 text-[17px] font-semibold",
                    isNavItemActive(item) ? "bg-muted text-accent" : "text-foreground"
                  )}
                >
                  {item.label}
                </NavLink>
              ))}
              {settings.data && (
                <a
                  href={toPhoneHref(settings.data.phone)}
                  className="mt-2 rounded-full bg-foreground px-4 py-4 text-center text-base font-semibold text-background"
                  onClick={closeMenu}
                >
                  {formatPhoneDisplay(settings.data.phone)}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
