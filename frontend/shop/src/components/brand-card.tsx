import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { resolveStorageUrl } from "@/api/client"
import { productsApi } from "@/api/products"
import { PhotoSlot } from "@/components/photo-slot"
import type { Brand } from "@/types/brand"

/** У марки нет своего цвета в БД — тёплые тона по кругу, чисто декоративно (как в макете). */
const TINTS = ["#F2E3D5", "#E3EDE9", "#EDE6F2", "#F3E6E3", "#E8EDF2"]

function pluralProducts(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return "товар"
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return "товара"
  return "товаров"
}

interface BrandCardProps {
  brand: Brand
  index: number
  variant?: "home" | "catalog"
}

export function BrandCard({ brand, index, variant = "catalog" }: BrandCardProps) {
  const count = useQuery({
    queryKey: ["products", "count", brand.id],
    queryFn: () => productsApi.listByBrand(brand.id),
    select: (data) => data.count,
  })

  const countLabel = count.data === undefined ? "" : `${count.data} ${pluralProducts(count.data)}`
  const tint = TINTS[index % TINTS.length]
  const photoUrl = resolveStorageUrl(brand.image_url)

  return (
    <Link
      to={`/brands/${brand.id}`}
      className="flex flex-col rounded-[30px] p-4 pb-5.5 transition-transform duration-200 hover:-translate-y-1.5"
      style={{ background: tint }}
    >
      <div className="relative mb-4.5 aspect-[16/10] overflow-hidden rounded-[22px] bg-white/55">
        <PhotoSlot src={photoUrl} alt={brand.name} label="Фото марки" className="h-full w-full" />
        {variant === "catalog" && countLabel && (
          <div className="absolute right-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold">
            {countLabel}
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="font-heading text-2xl font-semibold tracking-tight">{brand.name}</div>
        {brand.description && (
          <div className="mt-2 text-[15px] leading-snug text-[#5E544D]">{brand.description}</div>
        )}
      </div>
      {variant === "home" ? (
        countLabel && (
          <div className="mt-4 inline-flex w-fit items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-[13px] font-bold">
            {countLabel} →
          </div>
        )
      ) : (
        <div className="mt-4 inline-flex w-fit items-center gap-2 self-start rounded-full bg-foreground px-5 py-2.5 text-sm font-bold text-background">
          Открыть марку →
        </div>
      )}
    </Link>
  )
}
