import { useEffect, useMemo, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { Eye, EyeOff, Loader2, Plus, RefreshCw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { getErrorMessage } from "@/lib/api-error"
import { runBulkAction } from "@/lib/bulk-action"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable } from "@/components/data-table/data-table"
import { DataTableFacetedFilter, type FacetedFilterOption } from "@/components/data-table/data-table-faceted-filter"
import { DataTableSelectionBar } from "@/components/data-table/data-table-selection-bar"
import { getFilterValues, serializeSort } from "@/components/data-table/table-utils"
import { useTableParams } from "@/hooks/use-table-params"
import { createColumns } from "@/pages/products/columns"
import { productsApi } from "@/pages/products/api/products"
import { useUpdate } from "@/pages/products/hooks/use-update"
import { useDelete } from "@/pages/products/hooks/use-delete"
import { useBrandOptions } from "@/pages/products/hooks/use-brand-options"
import { AddProductModal } from "@/pages/products/add-modal"
import { EditProductSheet } from "@/pages/products/edit-sheet"
import type { Product } from "@/pages/products/types"

const IS_VISIBLE_OPTIONS: FacetedFilterOption[] = [
  { label: "Видимый", value: "true",  icon: Eye    },
  { label: "Скрытый",  value: "false", icon: EyeOff },
]

export function ProductsPage() {
  const { page, pageSize, sorting, columnFilters, search, setParams } = useTableParams()

  const selectedIsVisible = getFilterValues(columnFilters, "is_visible")
  const is_visible = selectedIsVisible.length === 1 ? selectedIsVisible[0] === "true" : undefined

  const selectedBrandIds = getFilterValues(columnFilters, "brand_id")
  const brand_id = selectedBrandIds.length === 1 ? selectedBrandIds[0] : undefined

  const params = {
    page,
    pageSize,
    // В админке по умолчанию (без явного клика по заголовку колонки) — новые сначала,
    // это привычнее для управления списком, чем сортировка по приоритету на витрине.
    sort: serializeSort(sorting) || "-created_at",
    q: search || undefined,
    brand_id,
    is_visible,
  }

  const query = useQuery({
    queryKey: ["products", params],
    queryFn: () => productsApi.list(params),
    placeholderData: keepPreviousData,
  })

  const brandOptions = useBrandOptions()

  const brandNameById = useMemo(
    () => Object.fromEntries((brandOptions.data ?? []).map((b) => [b.id, b.name])),
    [brandOptions.data]
  )
  const brandFilterOptions: FacetedFilterOption[] = useMemo(
    () => (brandOptions.data ?? []).map((b) => ({ label: b.name, value: b.id })),
    [brandOptions.data]
  )
  const columns = useMemo(() => createColumns({ brandNameById }), [brandNameById])

  const items = query.data?.items ?? []
  const totalCount = query.data?.count ?? 0

  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const filterKey = JSON.stringify(columnFilters)
  useEffect(() => { setRowSelection({}) }, [search, filterKey])

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id])
  const selectedCount = selectedIds.length
  const clearSelection = () => setRowSelection({})

  const [isLoadingSelectAll, setIsLoadingSelectAll] = useState(false)
  const selectAll = async () => {
    setIsLoadingSelectAll(true)
    try {
      const all = await productsApi.list({ ...params, page: 1, pageSize: totalCount })
      const next: Record<string, boolean> = {}
      for (const item of all.items) next[item.id] = true
      setRowSelection(next)
    } finally {
      setIsLoadingSelectAll(false)
    }
  }

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Product | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteSelectedOpen, setDeleteSelectedOpen] = useState(false)

  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false)
  const [isDeletingSelected, setIsDeletingSelected] = useState(false)

  const updateMutation = useUpdate()
  const deleteMutation = useDelete()

  // PUT заменяет сущность целиком — отправляем все поля, даже те, что эта конкретная
  // операция не меняет, беря их текущее значение из уже загруженной строки/записи.
  const handleChangePriority = async (product: Product, priority: number) => {
    try {
      await updateMutation.mutateAsync({
        id: product.id,
        payload: {
          brand_id: product.brand_id,
          name: product.name,
          short_description: product.short_description,
          long_description: product.long_description,
          variants: product.variants,
          priority,
          is_visible: product.is_visible,
        },
      })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleToggleVisibility = async (product: Product, isVisible: boolean) => {
    try {
      await updateMutation.mutateAsync({
        id: product.id,
        payload: {
          brand_id: product.brand_id,
          name: product.name,
          short_description: product.short_description,
          long_description: product.long_description,
          variants: product.variants,
          priority: product.priority,
          is_visible: isVisible,
        },
      })
      toast.success(isVisible ? "Товар показан" : "Товар скрыт")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleUpdateVisibility = async (isVisibleValue: boolean) => {
    setIsUpdatingVisibility(true)
    try {
      const { successCount, failCount } = await runBulkAction(selectedIds, async (id) => {
        const product = await productsApi.get(id)
        await updateMutation.mutateAsync({
          id,
          payload: {
            brand_id: product.brand_id,
            name: product.name,
            short_description: product.short_description,
            long_description: product.long_description,
            variants: product.variants,
            priority: product.priority,
            is_visible: isVisibleValue,
          },
        })
      })
      if (failCount === 0) toast.success(`Видимость обновлена: ${successCount}`)
      else if (successCount > 0) toast.warning(`Обновлено ${successCount} из ${selectedIds.length}, ${failCount} с ошибкой`)
      else toast.error("Не удалось обновить видимость")
      clearSelection()
    } finally {
      setIsUpdatingVisibility(false)
    }
  }

  const handleConfirmDeleteSelected = async () => {
    setIsDeletingSelected(true)
    try {
      const { successCount, failCount } = await runBulkAction(selectedIds, (id) => deleteMutation.mutateAsync(id))
      if (failCount === 0) toast.success(`Удалено товаров: ${successCount}`)
      else if (successCount > 0) toast.warning(`Удалено ${successCount} из ${selectedIds.length}, ${failCount} с ошибкой`)
      else toast.error("Не удалось удалить товары")
      clearSelection()
      setDeleteSelectedOpen(false)
    } finally {
      setIsDeletingSelected(false)
    }
  }

  const handleEdit = (p: Product) => { setEditTarget(p); setEditOpen(true) }
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast.success(`Товар «${deleteTarget.name}» удалён`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const tableProps = {
    data: items,
    getRowId: (row: Product) => row.id,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    sorting,
    onSortingChange: (s: typeof sorting) => setParams({ sorting: s }),
    globalFilter: search,
    onGlobalFilterChange: (q: string) => setParams({ search: q }),
    pagination: { pageIndex: page - 1, pageSize },
    onPaginationChange: (p: { pageIndex: number; pageSize: number }) =>
      setParams({ page: p.pageIndex + 1, pageSize: p.pageSize }),
    pageCount: Math.max(1, Math.ceil(totalCount / pageSize)),
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Товары</h2>
          <p className="text-muted-foreground">Управляйте каталогом товаров</p>
        </div>
        <Button size="lg" className="gap-1.5" onClick={() => setAddOpen(true)}>
          Добавить товар
          <Plus className="size-4" />
        </Button>
      </div>

      <DataTable
        {...tableProps}
        columns={columns}
        filterPlaceholder="Поиск товаров..."
        meta={{
          onEdit: handleEdit,
          onToggle: handleToggleVisibility,
          onDelete: setDeleteTarget,
          priority: {
            pending: updateMutation.isPending,
            onChange: handleChangePriority,
          },
        }}
        toolbar={
          <>
            <DataTableFacetedFilter
              title="Марка"
              options={brandFilterOptions}
              selected={selectedBrandIds}
              onChange={(values) => setParams({ filters: { brand_id: values } })}
            />
            <DataTableFacetedFilter
              title="Видимость"
              options={IS_VISIBLE_OPTIONS}
              selected={selectedIsVisible}
              onChange={(values) => setParams({ filters: { is_visible: values } })}
            />
          </>
        }
      />

      <DataTableSelectionBar
        count={selectedCount}
        totalCount={totalCount}
        isLoadingSelectAll={isLoadingSelectAll}
        onSelectAll={selectAll}
        onClear={clearSelection}
        actions={
          <>
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      disabled={isUpdatingVisibility}
                      aria-label="Видимость"
                    >
                      {isUpdatingVisibility
                        ? <Loader2 className="size-4 animate-spin" />
                        : <RefreshCw className="size-4" />
                      }
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="top">
                  {isUpdatingVisibility ? "Обновление..." : "Видимость"}
                </TooltipContent>
              </Tooltip>
              <DropdownMenuContent side="top" align="start">
                <DropdownMenuLabel className="text-xs text-muted-foreground">Изменить видимость</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleUpdateVisibility(true)}>
                  <Eye className="size-3.5 mr-2 text-green-500" /> Видимый
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleUpdateVisibility(false)}>
                  <EyeOff className="size-3.5 mr-2 text-red-500" /> Скрытый
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="destructive"
                  size="icon-sm"
                  disabled={isDeletingSelected}
                  onClick={() => setDeleteSelectedOpen(true)}
                  aria-label="Удалить"
                >
                  {isDeletingSelected
                    ? <Loader2 className="size-4 animate-spin" />
                    : <Trash2 className="size-4" />
                  }
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                {isDeletingSelected ? "Удаление..." : "Удалить"}
              </TooltipContent>
            </Tooltip>
          </>
        }
      />

      <AddProductModal open={addOpen} onOpenChange={setAddOpen} />
      <EditProductSheet open={editOpen} onOpenChange={setEditOpen} product={editTarget} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить товар?</AlertDialogTitle>
            <AlertDialogDescription>
              Товар <span className="font-medium text-foreground">{deleteTarget?.name}</span> будет удалён
              вместе с его фотографиями. Это действие необратимо.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteMutation.isPending ? "Удаление..." : "Удалить"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteSelectedOpen} onOpenChange={(o) => !o && !isDeletingSelected && setDeleteSelectedOpen(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить выбранные товары?</AlertDialogTitle>
            <AlertDialogDescription>
              Будет удалено <span className="font-medium text-foreground">{selectedCount}</span> товаров
              вместе с их фотографиями. Это действие необратимо.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingSelected}>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeletingSelected}
              onClick={handleConfirmDeleteSelected}
            >
              {isDeletingSelected ? "Удаление..." : `Удалить ${selectedCount}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
