import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Combobox } from "@/components/ui/combobox"
import { getErrorMessage } from "@/lib/api-error"
import { productsApi } from "@/pages/products/api/products"
import { useAddProduct } from "@/pages/collections/hooks/use-add-product"
import { useRemoveProduct } from "@/pages/collections/hooks/use-remove-product"

interface CollectionProductsSectionProps {
  collectionId: string
  brandId: string
}

export function CollectionProductsSection({ collectionId, brandId }: CollectionProductsSectionProps) {
  const [selectedProductId, setSelectedProductId] = useState("")
  const addProduct = useAddProduct()
  const removeProduct = useRemoveProduct()

  const includedQuery = useQuery({
    queryKey: ["collections", collectionId, "products"],
    queryFn: () => productsApi.list({ collection_id: collectionId, pageSize: 1000 }),
  })

  const brandProductsQuery = useQuery({
    queryKey: ["products", "by-brand", brandId],
    queryFn: () => productsApi.list({ brand_id: brandId, pageSize: 1000 }),
  })

  // Порядок отображения — по приоритету товара (как и везде), а не по собственной
  // позиции связи: включение в коллекцию больше не имеет своей позиции.
  const items = useMemo(() => includedQuery.data?.items ?? [], [includedQuery.data])

  const includedIds = useMemo(() => new Set(items.map((p) => p.id)), [items])

  const availableOptions = useMemo(
    () =>
      (brandProductsQuery.data?.items ?? [])
        .filter((p) => !includedIds.has(p.id))
        .map((p) => ({ value: p.id, label: p.name })),
    [brandProductsQuery.data, includedIds]
  )

  const handleAdd = async () => {
    if (!selectedProductId) return
    try {
      await addProduct.mutateAsync({ collectionId, productId: selectedProductId })
      setSelectedProductId("")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleRemove = async (productId: string) => {
    try {
      await removeProduct.mutateAsync({ collectionId, productId })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-2">
      <Label>Товары в коллекции</Label>

      <div className="flex gap-2">
        <Combobox
          className="flex-1"
          value={selectedProductId}
          onChange={setSelectedProductId}
          options={availableOptions}
          placeholder="Выберите товар"
          searchPlaceholder="Поиск товара..."
          emptyText="Нет доступных товаров"
          loading={brandProductsQuery.isLoading}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!selectedProductId || addProduct.isPending}
          onClick={handleAdd}
        >
          {addProduct.isPending ? <Loader2 className="size-4 animate-spin" /> : "Добавить"}
        </Button>
      </div>

      <div className="space-y-1 pt-1">
        {includedQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Загрузка...
          </div>
        ) : items.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">В коллекции нет товаров</p>
        ) : (
          items.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5"
            >
              <span className="min-w-0 flex-1 truncate text-sm">{product.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={removeProduct.isPending}
                onClick={() => handleRemove(product.id)}
                aria-label="Удалить из коллекции"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
