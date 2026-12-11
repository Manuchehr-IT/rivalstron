import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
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
import { createColumns } from "@/pages/collections/columns"
import { collectionsApi } from "@/pages/collections/api/collections"
import { useUpdate } from "@/pages/collections/hooks/use-update"
import { useDelete } from "@/pages/collections/hooks/use-delete"
import { useBrandOptions } from "@/pages/products/hooks/use-brand-options"
import { AddCollectionModal } from "@/pages/collections/add-modal"
import { EditCollectionSheet } from "@/pages/collections/edit-sheet"
import type { Collection } from "@/pages/collections/types"

const IS_VISIBLE_OPTIONS: FacetedFilterOption[] = [
  { label: "Видимый", value: "true",  icon: Eye    },
  { label: "Скрытый",  value: "false", icon: EyeOff },
]

export function CollectionsPage() {
  const navigate = useNavigate()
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
    queryKey: ["collections", params],
    queryFn: () => collectionsApi.list(params),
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
      const all = await collectionsApi.list({ ...params, page: 1, pageSize: totalCount })
      const next: Record<string, boolean> = {}
      for (const item of all.items) next[item.id] = true
      setRowSelection(next)
    } finally {
      setIsLoadingSelectAll(false)
    }
  }

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Collection | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null)
  const [deleteSelectedOpen, setDeleteSelectedOpen] = useState(false)

  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false)
  const [isDeletingSelected, setIsDeletingSelected] = useState(false)

  const updateMutation = useUpdate()
  const deleteMutation = useDelete()

  // PUT заменяет сущность целиком — отправляем все поля, даже те, что эта конкретная
  // операция не меняет, беря их текущее значение из уже загруженной строки/записи.
  const handleChangePriority = async (collection: Collection, priority: number) => {
    try {
      await updateMutation.mutateAsync({
        id: collection.id,
        payload: { brand_id: collection.brand_id, name: collection.name, priority, is_visible: collection.is_visible },
      })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleToggleVisibility = async (collection: Collection, isVisible: boolean) => {
    try {
      await updateMutation.mutateAsync({
        id: collection.id,
        payload: { brand_id: collection.brand_id, name: collection.name, priority: collection.priority, is_visible: isVisible },
      })
      toast.success(isVisible ? "Коллекция показана" : "Коллекция скрыта")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleUpdateVisibility = async (isVisibleValue: boolean) => {
    setIsUpdatingVisibility(true)
    try {
      const { successCount, failCount } = await runBulkAction(selectedIds, async (id) => {
        const collection = await collectionsApi.get(id)
        await updateMutation.mutateAsync({
          id,
          payload: { brand_id: collection.brand_id, name: collection.name, priority: collection.priority, is_visible: isVisibleValue },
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
      if (failCount === 0) toast.success(`Удалено коллекций: ${successCount}`)
      else if (successCount > 0) toast.warning(`Удалено ${successCount} из ${selectedIds.length}, ${failCount} с ошибкой`)
      else toast.error("Не удалось удалить коллекции")
      clearSelection()
      setDeleteSelectedOpen(false)
    } finally {
      setIsDeletingSelected(false)
    }
  }

  const handleOpen = (c: Collection) => navigate(`/collections/${c.id}`)
  const handleEdit = (c: Collection) => { setEditTarget(c); setEditOpen(true) }
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast.success(`Коллекция «${deleteTarget.name}» удалена`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const tableProps = {
    data: items,
    getRowId: (row: Collection) => row.id,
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
          <h2 className="text-2xl font-bold tracking-tight">Коллекции</h2>
          <p className="text-muted-foreground">Коллекции товаров по всем маркам</p>
        </div>
        <Button size="lg" className="gap-1.5" onClick={() => setAddOpen(true)}>
          Добавить коллекцию
          <Plus className="size-4" />
        </Button>
      </div>

      <DataTable
        {...tableProps}
        columns={columns}
        filterPlaceholder="Поиск коллекций..."
        onRowClick={handleOpen}
        meta={{
          onOpen: handleOpen,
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

      <AddCollectionModal open={addOpen} onOpenChange={setAddOpen} />
      <EditCollectionSheet open={editOpen} onOpenChange={setEditOpen} collection={editTarget} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить коллекцию?</AlertDialogTitle>
            <AlertDialogDescription>
              Коллекция <span className="font-medium text-foreground">{deleteTarget?.name}</span> будет удалена.
              Товары из неё не удаляются. Это действие необратимо.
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
            <AlertDialogTitle>Удалить выбранные коллекции?</AlertDialogTitle>
            <AlertDialogDescription>
              Будет удалено <span className="font-medium text-foreground">{selectedCount}</span> коллекций.
              Товары из них не удаляются. Это действие необратимо.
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
