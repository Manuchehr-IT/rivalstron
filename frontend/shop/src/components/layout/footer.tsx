import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { settingsApi } from "@/api/settings"
import { SITE_NAME, formatPhoneDisplay, toPhoneHref } from "@/lib/site-info"

export function Footer() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })

  return (
    <footer className="mx-2.5 mt-auto rounded-t-[44px] bg-dark text-dark-foreground/60 sm:mx-5">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-5 pb-6 pt-10 sm:grid-cols-2 sm:px-9 sm:pt-14 lg:grid-cols-3">
        <div>
          <Link to="/" className="mb-3.5 flex items-center gap-2.5">
            <img src="/logo.png" alt="" className="size-9 shrink-0 rounded-full object-cover" />
            <span className="font-heading text-[19px] font-semibold tracking-tight text-dark-foreground">
              {SITE_NAME}
            </span>
          </Link>
          <p className="max-w-[280px] text-sm leading-relaxed">
            Краски, грунты и шпатлёвки. Подберём комплект под вашу задачу — приезжайте или звоните.
          </p>
        </div>

        {settings.data && (
          <>
            <div>
              <div className="mb-3.5 text-xs font-bold uppercase tracking-wider text-dark-foreground/40">Контакты</div>
              <a
                href={toPhoneHref(settings.data.phone)}
                className="mb-2.5 block font-heading text-xl tracking-tight text-dark-foreground hover:text-accent"
              >
                {formatPhoneDisplay(settings.data.phone)}
              </a>
              {settings.data.email && (
                <a
                  href={`mailto:${settings.data.email}`}
                  className="mb-2.5 block text-[15px] hover:text-accent"
                >
                  {settings.data.email}
                </a>
              )}
              <div className="text-[15px] leading-relaxed">
                {settings.data.address}
                {settings.data.address_note && (
                  <>
                    <br />
                    {settings.data.address_note}
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="mb-3.5 text-xs font-bold uppercase tracking-wider text-dark-foreground/40">Соцсети</div>
              <div className="flex flex-col gap-2.5">
                {settings.data.socials.map((s) => (
                  <a key={s.name} href={s.href} className="text-[15px] text-dark-foreground/75 hover:text-accent">
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mx-auto max-w-[1240px] px-5 sm:px-9">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-5 text-[13px] text-dark-foreground/40">
          <span>© {new Date().getFullYear()} {SITE_NAME}</span>
          <span>Цены и наличие уточняйте по телефону</span>
        </div>
      </div>
    </footer>
  )
}
