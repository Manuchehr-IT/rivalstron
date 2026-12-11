import { PhotoSlot } from "@/components/photo-slot"
import { Seo } from "@/components/seo"
import { useSiteImages, type SiteImageSlot } from "@/hooks/use-site-images"

const PHOTOS: { slot: SiteImageSlot; label: string }[] = [
  { slot: "about_shelves", label: "Стеллажи со складом" },
  { slot: "about_color_matching", label: "Подбор цвета" },
  { slot: "about_pickup", label: "Выдача заказа" },
]

export function AboutPage() {
  const siteImage = useSiteImages()

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-9">
      <Seo
        title="О компании"
        description="Rivalstron — магазин материалов для кузовного ремонта. Как мы отбираем марки и чем помогаем с подбором."
      />

      <h1 className="mb-4.5 max-w-[780px] text-balance font-heading text-[32px] font-semibold leading-[1.04] tracking-tight sm:text-5xl">
        Магазин, с которым удобно работать
      </h1>
      <p className="mb-7 max-w-[640px] text-pretty text-base leading-relaxed text-muted-foreground sm:mb-10 sm:text-lg">
        Rivalstron — магазин материалов для кузовного ремонта: краски, грунты, шпатлёвки, абразивы и всё, что нужно
        между ними.
      </p>

      <div className="mb-7 aspect-[16/7] overflow-hidden rounded-[clamp(24px,3.4cqi,44px)] bg-[#F0E6DA] sm:mb-13">
        <PhotoSlot src={siteImage("about_banner")} alt="Rivalstron" label="Фото: магазин снаружи" className="h-full w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-7">
        <div className="rounded-[28px] bg-white p-6 sm:p-8">
          <h2 className="mb-3.5 font-heading text-[22px] font-semibold tracking-tight">Как мы работаем</h2>
          <p className="mb-3 text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
            Отбираем марки сами, перепробовав разные варианты — на полке только то, что сами считаем рабочим
            вариантом для кузовного ремонта.
          </p>
          <p className="text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
            Держим на складе основные позиции, чтобы не заставлять ждать неделю доставки под каждую мелочь.
          </p>
        </div>
        <div className="rounded-[28px] bg-white p-6 sm:p-8">
          <h2 className="mb-3.5 font-heading text-[22px] font-semibold tracking-tight">Чем помогаем</h2>
          <p className="mb-3 text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
            Подбираем совместимые материалы от грунта до лака, считаем расход на деталь, объясняем пропорции
            смешивания и время сушки.
          </p>
          <p className="text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
            Если красите впервые — расскажем последовательность и что можно не покупать.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-4.5">
        {PHOTOS.map(({ slot, label }) => (
          <div key={slot} className="aspect-square overflow-hidden rounded-3xl bg-[#F0E6DA]">
            <PhotoSlot src={siteImage(slot)} alt={label} label={label} className="h-full w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
