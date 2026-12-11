import { NotFoundPage } from "@/pages/not-found"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"
import { brandsApi } from "@/api/brands"
import { productsApi } from "@/api/products"
import { settingsApi } from "@/api/settings"
import { resolveStorageUrl } from "@/api/client"
import { Breadcrumb } from "@/components/breadcrumb"
import { PhotoSlot } from "@/components/photo-slot"
import { Seo } from "@/components/seo"
import { toPhoneHref } from "@/lib/site-info"
import { cn } from "@/lib/utils"

export function ProductPage() {
  const { productId } = useParams<{ productId: string }>()
  const [shot, setShot] = useState(0)

  const product = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productsApi.get(productId!),
    enabled: !!productId,
  })

  const brand = useQuery({
    queryKey: ["brand", product.data?.brand_id],
    queryFn: () => brandsApi.get(product.data!.brand_id),
    enabled: !!product.data,
  })

  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get })

  if (product.isLoading) {
    return <div className="mx-auto max-w-[1240px] px-4 py-16 text-center text-muted-foreground sm:px-7">Загрузка…</div>
  }

  if (product.isError || !product.data) {
    return <NotFoundPage />
  }

  const p = product.data
  const images = p.images
  const activeImage = images[shot] ?? images[0]
  const activeUrl = resolveStorageUrl(activeImage?.url)
  const hasVariants = p.variants.columns.length > 0 && p.variants.rows.length > 0

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-9">
      <Seo title={p.name} description={p.short_description ?? undefined} />
      <Breadcrumb
        items={[
          { label: "Продукты", to: "/brands" },
          { label: brand.data?.name ?? "…", to: brand.data ? `/brands/${brand.data.id}` : undefined },
          { label: p.name },
        ]}
      />

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <div className="aspect-square overflow-hidden rounded-[clamp(24px,3.4cqi,40px)] bg-[#F0E6DA]">
            <PhotoSlot src={activeUrl} alt={activeImage?.alt ?? p.name} label="Фото товара" className="h-full w-full" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {images.map((img, i) => {
                const thumbUrl = resolveStorageUrl(img.url)
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setShot(i)}
                    className={cn(
                      "size-16 overflow-hidden rounded-full border-2",
                      shot === i ? "border-foreground" : "border-transparent"
                    )}
                  >
                    {thumbUrl ? (
                      <img src={thumbUrl} alt={img.alt ?? ""} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-[#F0E6DA]" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div>
          {brand.data && (
            <div className="mb-4 inline-block rounded-full bg-muted px-3.5 py-1.5 text-xs font-bold text-muted-foreground">
              {brand.data.name}
            </div>
          )}
          <h1 className="mb-4 text-balance font-heading text-[28px] font-semibold leading-tight tracking-tight sm:text-5xl">
            {p.name}
          </h1>
          {p.short_description && (
            <p className="mb-7 text-pretty text-base leading-relaxed text-[#5E544D] sm:text-lg">{p.short_description}</p>
          )}

          {p.long_description && (
            <div className="mb-3.5 rounded-[26px] bg-white p-5 sm:p-7">
              <h2 className="mb-3 font-heading text-lg font-semibold tracking-tight">Описание</h2>
              <p className="whitespace-pre-line text-pretty text-[15px] leading-relaxed text-[#5E544D] sm:text-base">
                {p.long_description}
              </p>
            </div>
          )}

          {hasVariants && (
            <div className="rounded-[26px] bg-muted p-5 sm:p-7">
              <h2 className="mb-3.5 font-heading text-lg font-semibold tracking-tight">Варианты</h2>
              <div className="scrollbar-hide overflow-x-auto">
                <table className="w-full min-w-[320px] border-collapse text-sm">
                  <thead>
                    <tr>
                      {p.variants.columns.map((col) => (
                        <th key={col} className="border-b border-border py-2 pr-4 text-left font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {p.variants.rows.map((row) => (
                      <tr key={row.id}>
                        {p.variants.columns.map((col) => (
                          <td key={col} className="border-b border-border/60 py-2 pr-4">
                            {row.cells[col] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col flex-wrap gap-2.5 sm:flex-row">
            <a
              href={settings.data ? toPhoneHref(settings.data.phone) : undefined}
              className="rounded-full bg-accent px-7 py-4 text-center text-base font-bold text-accent-foreground transition-colors hover:bg-foreground"
            >
              Уточнить наличие
            </a>
            {brand.data && (
              <Link
                to={`/brands/${brand.data.id}`}
                className="rounded-full border-[1.5px] border-border px-6.5 py-4 text-center text-base font-semibold transition-colors hover:border-foreground hover:bg-muted"
              >
                ← Ко всем товарам марки
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
