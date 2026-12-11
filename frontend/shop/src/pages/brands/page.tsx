import { useQuery } from "@tanstack/react-query"
import { brandsApi } from "@/api/brands"
import { BrandCard } from "@/components/brand-card"
import { Seo } from "@/components/seo"

export function BrandsPage() {
  const brands = useQuery({ queryKey: ["brands"], queryFn: brandsApi.list })

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-9">
      <Seo title="Марки" description="Каталог товарных марок красок и материалов для кузовного ремонта." />

      <h1 className="mb-4 font-heading text-[32px] font-semibold tracking-tight sm:text-5xl">Товарные марки</h1>
      <p className="mb-7 max-w-[560px] text-pretty text-[15px] leading-relaxed text-muted-foreground sm:mb-10 sm:text-lg">
        Выберите марку — внутри товары можно отфильтровать по коллекциям.
      </p>

      {brands.isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-[30px] bg-muted" />
          ))}
        </div>
      )}

      {brands.isError && <p className="text-sm text-destructive">Не удалось загрузить марки</p>}

      {brands.data && brands.data.items.length === 0 && (
        <p className="text-sm text-muted-foreground">Марки пока не добавлены</p>
      )}

      {brands.data && brands.data.items.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.data.items.map((brand, i) => (
            <BrandCard key={brand.id} brand={brand} index={i} variant="catalog" />
          ))}
        </div>
      )}
    </div>
  )
}
