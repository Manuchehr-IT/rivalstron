import { isAxiosError } from "axios"
import { NotFoundPage } from "@/pages/not-found"
import { useEffect } from "react"
import { useQueries, useQuery } from "@tanstack/react-query"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { brandsApi } from "@/api/brands"
import { collectionsApi } from "@/api/collections"
import { productsApi } from "@/api/products"
import { resolveStorageUrl } from "@/api/client"
import { Breadcrumb } from "@/components/breadcrumb"
import { PhotoSlot } from "@/components/photo-slot"
import { Seo } from "@/components/seo"
import { cn } from "@/lib/utils"

const ALL = "all"
const COLLECTION_PARAM = "collection"

// Названия коллекций, которые уже приходили в списке: у скрытой/удалённой коллекции API имени
// не отдаёт (404), но если посетитель видел её раньше в этой сессии — в плашке покажем имя.
const knownCollectionNames = new Map<string, string>()

export function BrandProductsPage() {
  const { brandId } = useParams<{ brandId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedCollectionId = searchParams.get(COLLECTION_PARAM)

  const brand = useQuery({
    queryKey: ["brand", brandId],
    queryFn: () => brandsApi.get(brandId!),
    enabled: !!brandId,
  })

  const collections = useQuery({
    queryKey: ["collections", brandId],
    queryFn: () => collectionsApi.listByBrand(brandId!),
    enabled: !!brandId,
  })

  useEffect(() => {
    collections.data?.items.forEach((c) => knownCollectionNames.set(c.id, c.name))
  }, [collections.data])

  // Коллекция из ссылки может оказаться скрытой или удалённой — публичный список её не содержит.
  // Пока список не загрузился, судить рано.
  // isFetching: при возврате на страницу react-query сперва отдаёт закешированный список (в нём
  // скрытая с тех пор коллекция ещё может быть) — решаем только по свежему ответу.
  const collectionsReady = (collections.isSuccess && !collections.isFetching) || collections.isError
  const isRequestedAvailable =
    !requestedCollectionId || !collectionsReady || !collections.isSuccess || collections.data.items.some((c) => c.id === requestedCollectionId)
  const unavailableCollectionId = requestedCollectionId && collectionsReady && !isRequestedAvailable ? requestedCollectionId : null
  const collectionId = requestedCollectionId && isRequestedAvailable ? requestedCollectionId : ALL

  const selectCollection = (id: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (id === ALL) next.delete(COLLECTION_PARAM)
        else next.set(COLLECTION_PARAM, id)
        return next
      },
      { replace: true },
    )
  }

  const products = useQuery({
    queryKey: ["products", brandId, collectionId],
    queryFn: () => productsApi.listByBrand(brandId!, collectionId === ALL ? undefined : collectionId),
    enabled: !!brandId && (!requestedCollectionId || collectionsReady),
  })

  // Коллекцию могли скрыть, пока страница была открыта (список коллекций мы не перезапрашиваем сами):
  // товары по ней дадут 404 — обновляем список, после чего она пропадёт из чипов, а страница
  // сбросится на «Все товары» с плашкой.
  const productsNotFound = isAxiosError(products.error) && products.error.response?.status === 404
  const refetchCollections = collections.refetch
  useEffect(() => {
    if (productsNotFound && collectionId !== ALL) void refetchCollections()
  }, [productsNotFound, collectionId, refetchCollections])

  const allProducts = useQuery({
    queryKey: ["products", brandId, ALL],
    queryFn: () => productsApi.listByBrand(brandId!),
    enabled: !!brandId,
  })

  const collectionCounts = useQueries({
    queries: (collections.data?.items ?? []).map((c) => ({
      queryKey: ["products", "count", brandId, c.id],
      queryFn: () => productsApi.listByBrand(brandId!, c.id),
      select: (data: { count: number }) => data.count,
      enabled: !!brandId,
    })),
  })

  const chips = [
    { id: ALL, label: "Все товары", count: allProducts.data?.count },
    ...(collections.data?.items.map((c, i) => ({ id: c.id, label: c.name, count: collectionCounts[i]?.data })) ?? []),
  ]

  // скрытая или несуществующая марка — бэкенд отвечает 404
  if (brand.isError) return <NotFoundPage />

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-5 sm:px-7 sm:pb-16 sm:pt-9">
      <Seo title={brand.data?.name ?? "Марка"} description={brand.data?.description ?? undefined} />
      <Breadcrumb
        items={[
          { label: "Продукты", to: "/brands" },
          { label: brand.data?.name ?? "…" },
        ]}
      />

      <div className="mb-5 rounded-[34px] bg-muted p-6 sm:mb-7 sm:p-11">
        <div className="max-w-xl">
          <h1 className="mb-3.5 font-heading text-[30px] font-semibold leading-tight tracking-tight sm:text-5xl">
            {brand.data ? brand.data.name : "…"}
          </h1>
          {brand.data?.description && (
            <p className="text-[15px] leading-relaxed text-[#5E544D] sm:text-base">{brand.data.description}</p>
          )}
        </div>
      </div>

      {unavailableCollectionId && (
        <div
          role="status"
          className="mb-4 flex items-start justify-between gap-3 rounded-2xl bg-[#FBEFD9] px-5 py-3.5 text-sm text-[#7A5A1E] sm:mb-6"
        >
          <p>
            {knownCollectionNames.has(unavailableCollectionId)
              ? `Коллекция «${knownCollectionNames.get(unavailableCollectionId)}» на текущий момент недоступна.`
              : "Эта коллекция на текущий момент недоступна."}{" "}
            Показаны все товары марки.
          </p>
          <button
            type="button"
            onClick={() => selectCollection(ALL)}
            className="shrink-0 font-semibold underline-offset-2 hover:underline"
          >
            Скрыть
          </button>
        </div>
      )}

      {chips.length > 1 && (
        <div className="scrollbar-hide mb-4 flex items-center gap-2 overflow-x-auto pb-2.5 pt-1 sm:mb-6">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCollection(c.id)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                collectionId === c.id ? "bg-foreground text-background" : "bg-white text-[#5E544D] hover:bg-muted"
              )}
            >
              {c.label}
              {c.count !== undefined && <span className="opacity-60"> · {c.count}</span>}
            </button>
          ))}
        </div>
      )}

      {products.isLoading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-3xl bg-muted" />
          ))}
        </div>
      )}

      {products.isError && !productsNotFound && <p className="text-sm text-destructive">Не удалось загрузить товары</p>}

      {products.data && products.data.items.length === 0 && (
        <p className="text-sm text-muted-foreground">Товаров в этой коллекции пока нет</p>
      )}

      {products.data && products.data.items.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.data.items.map((product) => {
            const cover = product.images[0]
            const coverUrl = resolveStorageUrl(cover?.url)
            return (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="flex flex-col rounded-[26px] bg-white p-3.5 pb-5 transition-transform duration-200 hover:-translate-y-1.5"
              >
                <div className="mb-4 aspect-square overflow-hidden rounded-[20px] bg-[#F4EDE4]">
                  <PhotoSlot src={coverUrl} alt={cover?.alt ?? product.name} label="Фото" className="h-full w-full" />
                </div>
                <div className="px-1.5">
                  <div className="font-heading text-lg font-semibold leading-tight tracking-tight">{product.name}</div>
                  {product.short_description && (
                    <div className="mt-2 text-sm leading-snug text-[#7A6F68]">{product.short_description}</div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
