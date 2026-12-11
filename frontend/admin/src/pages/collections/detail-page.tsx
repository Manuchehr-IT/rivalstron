import { useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff, Loader2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useBrandOptions } from "@/pages/products/hooks/use-brand-options"
import { useCollection } from "@/pages/collections/hooks/use-collection"
import { CollectionProductsSection } from "@/pages/collections/collection-products-section"
import { EditCollectionSheet } from "@/pages/collections/edit-sheet"

const DEFAULT_TAB = "overview"

export function CollectionDetailPage() {
  const navigate = useNavigate()
  const { collectionId } = useParams<{ collectionId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editOpen, setEditOpen] = useState(false)

  const activeTab = searchParams.get("tab") ?? DEFAULT_TAB
  const setTab = (tab: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (tab === DEFAULT_TAB) next.delete("tab")
        else next.set("tab", tab)
        return next
      },
      { replace: true }
    )

  const collectionQuery = useCollection(collectionId)
  const brandOptions = useBrandOptions()
  const brandNameById = Object.fromEntries((brandOptions.data ?? []).map((b) => [b.id, b.name]))

  const collection = collectionQuery.data

  if (collectionQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Загрузка...
      </div>
    )
  }

  if (!collection) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-sm text-muted-foreground">
        Коллекция не найдена
        <Button variant="outline" size="sm" onClick={() => navigate("/collections")}>
          К списку коллекций
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate("/collections")} aria-label="Назад">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground">Коллекция</p>
          <h2 className="text-2xl font-bold tracking-tight truncate">{collection.name}</h2>
        </div>
        <Button variant="outline" className="gap-1.5" onClick={() => setEditOpen(true)}>
          <Pencil className="size-4" />
          Редактировать
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Основное</TabsTrigger>
          <TabsTrigger value="products">Товары</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Марка</span>
                <span className="text-sm font-medium">{brandNameById[collection.brand_id] ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Видимость</span>
                {collection.is_visible ? (
                  <Badge variant="outline" className="rounded-lg bg-green-200/30 text-green-600 border-green-300 dark:text-green-100 gap-1">
                    <Eye className="size-3" /> Видимый
                  </Badge>
                ) : (
                  <Badge variant="outline" className="rounded-lg bg-gray-200/30 text-gray-600 border-gray-300 dark:text-gray-100 gap-1">
                    <EyeOff className="size-3" /> Скрытый
                  </Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Создана</span>
                <span className="text-sm font-medium">
                  {new Date(collection.created_at).toLocaleString("ru-RU", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <CollectionProductsSection collectionId={collection.id} brandId={collection.brand_id} />
        </TabsContent>
      </Tabs>

      <EditCollectionSheet open={editOpen} onOpenChange={setEditOpen} collection={collection} />
    </div>
  )
}
