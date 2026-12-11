import { useQuery } from "@tanstack/react-query"
import { Layers, Package, Tag, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { brandsApi } from "@/pages/brands/api/brands"
import { collectionsApi } from "@/pages/collections/api/collections"
import { productsApi } from "@/pages/products/api/products"

interface StatCardProps {
  title: string
  to: string
  icon: LucideIcon
  count: number | undefined
  isLoading: boolean
  isError: boolean
}

function StatCard({ title, to, icon: Icon, count, isLoading, isError }: StatCardProps) {
  return (
    <Link to={to} className="block rounded-xl transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card>
        <CardContent className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            {isLoading ? (
              <Skeleton className="h-9 w-16" />
            ) : (
              <p className="text-3xl font-bold tracking-tight">{isError ? "—" : count}</p>
            )}
          </div>
          <div className="flex size-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Icon className="size-5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

// Нужен только общий count, поэтому берём страницу из одной записи, а не весь список.
const COUNT_PARAMS = { page: 1, pageSize: 1 }

export function DashboardPage() {
  const brands = useQuery({ queryKey: ["brands", "dashboard-count"], queryFn: () => brandsApi.list(COUNT_PARAMS) })
  const collections = useQuery({
    queryKey: ["collections", "dashboard-count"],
    queryFn: () => collectionsApi.list(COUNT_PARAMS),
  })
  const products = useQuery({ queryKey: ["products", "dashboard-count"], queryFn: () => productsApi.list(COUNT_PARAMS) })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Дашборд</h2>
        <p className="text-muted-foreground">Сколько всего записей в каталоге</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Марки" to="/brands" icon={Tag} count={brands.data?.count} isLoading={brands.isLoading} isError={brands.isError} />
        <StatCard
          title="Коллекции"
          to="/collections"
          icon={Layers}
          count={collections.data?.count}
          isLoading={collections.isLoading}
          isError={collections.isError}
        />
        <StatCard
          title="Товары"
          to="/products"
          icon={Package}
          count={products.data?.count}
          isLoading={products.isLoading}
          isError={products.isError}
        />
      </div>
    </div>
  )
}
