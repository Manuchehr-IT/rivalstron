import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { settingsApi } from "@/api/settings"
import { Seo } from "@/components/seo"
import { formatPhoneDisplay, toPhoneHref } from "@/lib/site-info"

export function NotFoundPage() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-12">
      <Seo title="Страница не найдена" description="Такой страницы не существует — возможно, ссылка устарела." />
      {/* Ошибка — не бизнес-страница сайта, индексировать не нужно независимо от хоста. */}
      <meta name="robots" content="noindex" />

      <div className="relative overflow-hidden rounded-[28px] bg-muted p-8 sm:rounded-[40px] sm:p-12 md:p-16">
        <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-2 sm:gap-12">
          <div className="relative flex min-h-[220px] items-center justify-center sm:min-h-[280px]">
            <div className="absolute aspect-square w-[78%] rounded-[52%_48%_44%_56%/50%_44%_56%_50%] bg-white" />
            <div className="relative flex items-center font-heading text-[72px] font-bold leading-[0.9] tracking-[-0.06em] sm:text-[110px] md:text-[150px]">
              <span>4</span>
              <span className="relative mx-[0.04em] block size-[0.72em] rounded-full bg-accent shadow-[inset_-0.08em_-0.08em_0_rgba(0,0,0,0.12)]">
                <span className="absolute left-1/2 top-[-0.16em] h-[0.22em] w-[0.09em] -translate-x-1/2 rounded-full bg-foreground" />
              </span>
              <span>4</span>
            </div>
            <div className="absolute bottom-[6%] right-[4%] -rotate-6 whitespace-nowrap rounded-full bg-foreground px-4 py-2.5 text-[13px] font-bold text-white">
              оттенок не найден
            </div>
          </div>

          <div>
            <div className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-accent">Ошибка 404</div>
            <h1 className="mb-4 text-balance font-heading text-[28px] font-semibold leading-tight tracking-tight sm:text-5xl">
              Эта страница закрасилась
            </h1>
            <p className="mb-7 max-w-[460px] text-pretty text-[15px] leading-relaxed text-[#5E544D] sm:text-lg">
              Возможно, ссылка устарела или товар переехал в другую марку. Вернитесь на главную или позвоните —
              подскажем, где найти нужное.
            </p>

            <div className="flex max-w-[460px] flex-col gap-2.5 sm:flex-row">
              <Link
                to="/"
                className="flex-1 whitespace-nowrap rounded-full bg-accent px-6 py-4 text-center text-base font-bold text-accent-foreground transition-colors hover:bg-foreground"
              >
                На главную
              </Link>
              <Link
                to="/brands"
                className="flex-1 whitespace-nowrap rounded-full bg-white px-6 py-4 text-center text-base font-semibold transition-colors hover:bg-foreground hover:text-white"
              >
                Все продукты
              </Link>
            </div>

            {settings.data && (
              <a
                href={toPhoneHref(settings.data.phone)}
                className="mt-3.5 flex max-w-[460px] items-center gap-3.5 rounded-3xl bg-white p-3.5 transition-colors hover:bg-foreground hover:text-white"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted">
                  <span className="block size-3 rounded-full bg-accent" />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[13px] font-medium opacity-65">Не нашли нужное? Позвоните</span>
                  <span className="whitespace-nowrap font-heading text-lg font-semibold tracking-tight">
                    {formatPhoneDisplay(settings.data.phone)}
                  </span>
                </span>
                <span className="ml-auto text-lg font-bold">→</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
