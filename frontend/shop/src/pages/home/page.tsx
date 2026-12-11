import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Paintbrush, Phone, Users } from "lucide-react"
import { brandsApi } from "@/api/brands"
import { productsApi } from "@/api/products"
import { settingsApi } from "@/api/settings"
import { useSiteImages } from "@/hooks/use-site-images"
import { BrandCard } from "@/components/brand-card"
import { PhotoSlot } from "@/components/photo-slot"
import { Seo } from "@/components/seo"
import { SITE_NAME, formatPhoneDisplay, toPhoneHref } from "@/lib/site-info"

export function HomePage() {
  const brands = useQuery({ queryKey: ["brands"], queryFn: brandsApi.list })
  const products = useQuery({ queryKey: ["products", "all"], queryFn: () => productsApi.list() })
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })
  const siteImage = useSiteImages()
  const sellerPhoto = siteImage("home_seller")

  const featuredBrands = (brands.data?.items ?? []).slice(0, 3)

  return (
    <div>
      <Seo
        title={SITE_NAME}
        description="Магазин материалов для кузовного ремонта: краски, грунты, шпатлёвки и расходники. Подбор по телефону, свой склад."
      />
      {/* Hero */}
      <section className="mx-auto max-w-[1240px] px-4 pb-9 pt-5 sm:px-7 sm:pb-16 sm:pt-11">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-muted py-2 pl-2.5 pr-4 text-[13px] font-semibold text-muted-foreground">
              <span className="grid size-[22px] place-items-center rounded-full bg-accent text-accent-foreground">
                <Paintbrush className="size-3" />
              </span>
              Магазин красок и материалов
            </div>
            <h1 className="mb-5 text-balance font-heading text-[34px] font-semibold leading-[1.03] tracking-tight sm:text-[56px]">
              Подберём краску
              <br />
              под ваш ремонт — <span className="italic text-accent">по-человечески</span>
            </h1>
            <p className="mb-7 max-w-[500px] text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
              Краски, грунты, шпатлёвки и расходники для кузовного ремонта. Расскажите, что нужно — соберём
              совместимый комплект и объясним порядок работы.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/brands"
                className="whitespace-nowrap rounded-full bg-accent px-7.5 py-4 text-base font-bold text-accent-foreground transition-colors hover:bg-foreground"
              >
                Смотреть продукты
              </Link>
              <Link
                to="/contacts"
                className="whitespace-nowrap rounded-full border-[1.5px] border-border px-7 py-4 text-base font-semibold transition-colors hover:border-foreground hover:bg-muted"
              >
                Как доехать
              </Link>
            </div>
          </div>

          <div className="relative pb-6 sm:pb-11">
            <div className="aspect-square overflow-hidden rounded-[52%_48%_44%_56%/50%_44%_56%_50%] bg-[#F0E6DA]">
              <PhotoSlot src={siteImage("home_hero")} alt="Краски Rivalstron" label="Фото: магазин" className="h-full w-full" />
            </div>
            <div className="absolute bottom-0 left-0 flex max-w-[280px] items-center gap-3.5 rounded-3xl bg-white p-4 shadow-[0_16px_34px_-22px_rgba(36,31,28,0.45)]">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#E3EDE9]">
                <Phone className="size-[18px] text-[#3F5A54]" />
              </span>
              <div>
                <div className="text-[15px] font-bold">Подбор по телефону</div>
                <div className="text-[13px] text-[#7A6F68]">быстро, без записи</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-11 sm:grid-cols-4">
          <div className="rounded-[22px] bg-white p-5">
            <div className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {brands.data ? brands.data.count : "—"}
            </div>
            <div className="mt-2 text-[13px] leading-snug text-[#7A6F68]">марок в каталоге</div>
          </div>
          <div className="rounded-[22px] bg-white p-5">
            <div className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {products.data ? products.data.count : "—"}
            </div>
            <div className="mt-2 text-[13px] leading-snug text-[#7A6F68]">товаров в наличии</div>
          </div>
          <div className="rounded-[22px] bg-white p-5">
            <div className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Подбор</div>
            <div className="mt-2 text-[13px] leading-snug text-[#7A6F68]">по телефону, бесплатно</div>
          </div>
          <div className="rounded-[22px] bg-white p-5">
            <div className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Склад</div>
            <div className="mt-2 text-[13px] leading-snug text-[#7A6F68]">большая часть — в наличии</div>
          </div>
        </div>
      </section>

      {/* О нас (превью) */}
      <section className="mx-2.5 rounded-[clamp(28px,4cqi,56px)] bg-muted sm:mx-5">
        <div className="mx-auto max-w-[1240px] px-5 py-9 sm:px-11 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
            <div className="relative">
              <div className="aspect-[4/5] max-w-[380px] overflow-hidden rounded-[28px] bg-[#E9DFD2]">
                <PhotoSlot
                  src={siteImage("home_showcase")}
                  alt="Витрина с красками Rivalstron в магазине"
                  label="Фото: внутри магазина"
                  className="h-full w-full"
                />
              </div>
              {sellerPhoto && (
                <div className="absolute -bottom-4.5 right-0 aspect-square w-[46%] max-w-[200px] overflow-hidden rounded-[22px] border-[6px] border-muted bg-[#E3EDE9]">
                  <PhotoSlot src={sellerPhoto} alt="Продавец Rivalstron" className="h-full w-full" />
                </div>
              )}
            </div>
            <div>
              <div className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-accent">О нас</div>
              <h2 className="mb-4.5 text-balance font-heading text-[26px] font-semibold leading-tight tracking-tight sm:text-4xl">
                Магазин с большим складом материалов
              </h2>
              <p className="mb-3.5 max-w-[520px] text-pretty text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
                Продаём материалы для покраски и кузовного ремонта — от грунтов и шпатлёвок до финишных лаков и
                расходников. Знаем особенности каждой линейки, которую держим на полке.
              </p>
              <p className="mb-6 max-w-[520px] text-pretty text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
                Приезжайте с вопросом — поможем и частнику, который красит деталь в гараже, и сервису, который
                закупает оптом.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold transition-colors hover:bg-foreground hover:text-background"
              >
                Подробнее о нас →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Марки */}
      <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-7 sm:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <div className="mb-3 text-[13px] font-bold uppercase tracking-wider text-accent">Марки</div>
            <h2 className="font-heading text-[26px] font-semibold tracking-tight sm:text-4xl">
              Марки, которым доверяем
            </h2>
          </div>
          <Link
            to="/brands"
            className="whitespace-nowrap rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold transition-colors hover:bg-foreground hover:text-background"
          >
            Все продукты →
          </Link>
        </div>

        {brands.isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-[30px] bg-muted" />
            ))}
          </div>
        )}

        {featuredBrands.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {featuredBrands.map((brand, i) => (
              <BrandCard key={brand.id} brand={brand} index={i} variant="home" />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1240px] px-4 pb-10 sm:px-7 sm:pb-16">
        <div className="grid grid-cols-1 items-center gap-8 rounded-[clamp(24px,3.4cqi,44px)] bg-dark p-7 text-dark-foreground sm:grid-cols-2 sm:p-12">
          <div>
            <div className="text-balance font-heading text-xl font-medium leading-snug tracking-tight sm:text-[26px]">
              «Позвоните и скажите, что красите.<br/>Дальше мы сами посчитаем, сколько и чего нужно.»
            </div>
            <div className="mt-5 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-white/15">
                <Users className="size-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold">Команда Rivalstron</div>
                <div className="text-[13px] text-white/60">подбор материалов</div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            {settings.data && (
              <a
                href={toPhoneHref(settings.data.phone)}
                className="rounded-full bg-accent py-4.5 text-center text-[17px] font-bold text-accent-foreground transition-colors hover:bg-white hover:text-foreground"
              >
                {formatPhoneDisplay(settings.data.phone)}
              </a>
            )}
            <Link
              to="/contacts"
              className="rounded-full border-[1.5px] border-white/20 py-4 text-center text-base font-semibold transition-colors hover:bg-white/10"
            >
              Написать в мессенджер
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
