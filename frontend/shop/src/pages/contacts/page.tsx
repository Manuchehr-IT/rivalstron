import { useQuery } from "@tanstack/react-query"
import { settingsApi } from "@/api/settings"
import { Seo } from "@/components/seo"
import { formatPhoneDisplay, toPhoneHref } from "@/lib/site-info"

export function ContactsPage() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-9">
      <Seo title="Контакты" description="Адрес, телефон и мессенджеры магазина Rivalstron." />

      <h1 className="mb-7 font-heading text-[32px] font-semibold tracking-tight sm:mb-10 sm:text-5xl">
        Заходите и звоните
      </h1>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 sm:gap-7">
        <div className="flex flex-col gap-3.5">
          {settings.data && (
            <>
              <div className="rounded-[28px] bg-dark p-6 text-dark-foreground sm:p-8">
                <div className="mb-2.5 text-[13px] font-bold uppercase tracking-wider text-dark-foreground/55">
                  Телефон
                </div>
                <a
                  href={toPhoneHref(settings.data.phone)}
                  className="font-heading text-[26px] font-semibold tracking-tight hover:text-accent sm:text-[34px]"
                >
                  {formatPhoneDisplay(settings.data.phone)}
                </a>
                <div className="mt-2.5 text-sm text-dark-foreground/60">Звоните с вопросом по подбору — это бесплатно</div>
                {settings.data.email && (
                  <a
                    href={`mailto:${settings.data.email}`}
                    className="mt-4 block text-[15px] text-dark-foreground/80 hover:text-accent"
                  >
                    {settings.data.email}
                  </a>
                )}
              </div>

              <div className="rounded-[28px] bg-white p-6 sm:p-8">
                <div className="mb-2.5 text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Адрес</div>
                <div className="text-lg font-semibold leading-snug sm:text-xl">{settings.data.address}</div>
                {settings.data.address_note && (
                  <div className="mt-2 text-[15px] leading-relaxed text-[#7A6F68]">{settings.data.address_note}</div>
                )}
              </div>

              <div>
                <div className="mb-3 mt-1 text-[13px] font-bold uppercase tracking-wider text-muted-foreground">
                  Мессенджеры и соцсети
                </div>
                <div className="flex flex-wrap gap-2">
                  {settings.data.socials.map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      className="inline-flex items-center gap-2.5 rounded-full bg-white px-5.5 py-3.5 text-[15px] font-semibold transition-colors hover:bg-foreground hover:text-background"
                    >
                      {s.name}
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative aspect-[3/4] overflow-hidden rounded-[clamp(24px,3.4cqi,40px)] bg-[#E9DFD2] sm:aspect-[4/4]">
          {settings.data ? (
            <iframe
              title="Карта проезда"
              src={
                settings.data.map_embed_url ??
                `https://www.google.com/maps?q=${encodeURIComponent(settings.data.address)}&output=embed`
              }
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(36,31,28,.05) 0 1px, transparent 1px 48px), repeating-linear-gradient(0deg, rgba(36,31,28,.05) 0 1px, transparent 1px 48px)",
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
