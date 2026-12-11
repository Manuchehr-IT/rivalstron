import { useEffect, useState } from "react"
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
import { columns } from "@/pages/brands/columns"
import { brandsApi } from "@/pages/brands/api/brands"
import { useUpdate } from "@/pages/brands/hooks/use-update"
import { useDelete } from "@/pages/brands/hooks/use-delete"
import { AddBrandModal } from "@/pages/brands/add-modal"
import { EditBrandSheet } from "@/pages/brands/edit-sheet"
import type { Brand } from "@/pages/brands/types"

const IS_VISIBLE_OPTIONS: FacetedFilterOption[] = [
  { label: "Видимый", value: "true",  icon: Eye    },
  { label: "Скрытый",  value: "false", icon: EyeOff },
]

export function BrandsPage() {
  const { page, pageSize, sorting, columnFilters, search, setParams } = useTableParams()

  const selectedIsVisible = getFilterValues(columnFilters, "is_visible")
  const is_visible = selectedIsVisible.length === 1 ? selectedIsVisible[0] === "true" : undefined

  const params = {
    page,
    pageSize,
    // В админке по умолчанию (без явного клика по заголовку колонки) — новые сначала,
    // это привычнее для управления списком, чем сортировка по приоритету на витрине.
    sort: serializeSort(sorting) || "-created_at",
    q: search || undefined,
    is_visible,
  }

  const query = useQuery({
    queryKey: ["brands", params],
    queryFn: () => brandsApi.list(params),
    placeholderData: keepPreviousData,
  })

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
      const all = await brandsApi.list({ ...params, page: 1, pageSize: totalCount })
      const next: Record<string, boolean> = {}
      for (const item of all.items) next[item.id] = true
      setRowSelection(next)
    } finally {
      setIsLoadingSelectAll(false)
    }
  }

  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Brand | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null)
  const [deleteSelectedOpen, setDeleteSelectedOpen] = useState(false)

  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false)
  const [isDeletingSelected, setIsDeletingSelected] = useState(false)

  const updateMutation = useUpdate()
  const deleteMutation = useDelete()

  // PUT заменяет сущность целиком — отправляем все поля, даже те, что эта конкретная
  // операция не меняет, беря их текущее значение из уже загруженной строки/записи.
  const handleChangePriority = async (brand: Brand, priority: number) => {
    try {
      await updateMutation.mutateAsync({
        id: brand.id,
        payload: { name: brand.name, description: brand.description, priority, is_visible: brand.is_visible },
      })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleToggleVisibility = async (brand: Brand, isVisible: boolean) => {
    try {
      await updateMutation.mutateAsync({
        id: brand.id,
        payload: { name: brand.name, description: brand.description, priority: brand.priority, is_visible: isVisible },
      })
      toast.success(isVisible ? "Марка показана" : "Марка скрыта")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleUpdateVisibility = async (isVisibleValue: boolean) => {
    setIsUpdatingVisibility(true)
    try {
      const { successCount, failCount } = await runBulkAction(selectedIds, async (id) => {
        const brand = await brandsApi.get(id)
        await updateMutation.mutateAsync({
          id,
          payload: { name: brand.name, description: brand.description, priority: brand.priority, is_visible: isVisibleValue },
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
      if (failCount === 0) toast.success(`Удалено марок: ${successCount}`)
      else if (successCount > 0) toast.warning(`Удалено ${successCount} из ${selectedIds.length}, ${failCount} с ошибкой`)
      else toast.error("Не удалось удалить марки")
      clearSelection()
      setDeleteSelectedOpen(false)
    } finally {
      setIsDeletingSelected(false)
    }
  }

  const handleEdit = (b: Brand) => { setEditTarget(b); setEditOpen(true) }
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      toast.success(`Марка «${deleteTarget.name}» удалена`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const tableProps = {
    data: items,
    getRowId: (row: Brand) => row.id,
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
          <h2 className="text-2xl font-bold tracking-tight">Марки</h2>
          <p className="text-muted-foreground">Управляйте марками красок</p>
        </div>
        <Button size="lg" className="gap-1.5" onClick={() => setAddOpen(true)}>
          Добавить марку
          <Plus className="size-4" />
        </Button>
      </div>

      <DataTable
        {...tableProps}
        columns={columns}
        filterPlaceholder="Поиск марок..."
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
          <DataTableFacetedFilter
            title="Видимость"
            options={IS_VISIBLE_OPTIONS}
            selected={selectedIsVisible}
            onChange={(values) => setParams({ filters: { is_visible: values } })}
          />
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

      <AddBrandModal open={addOpen} onOpenChange={setAddOpen} />
      <EditBrandSheet open={editOpen} onOpenChange={setEditOpen} brand={editTarget} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить марку?</AlertDialogTitle>
            <AlertDialogDescription>
              Марка <span className="font-medium text-foreground">{deleteTarget?.name}</span> будет удалена
              вместе со всеми её коллекциями и товарами. Это действие необратимо.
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
            <AlertDialogTitle>Удалить выбранные марки?</AlertDialogTitle>
            <AlertDialogDescription>
              Будет удалено <span className="font-medium text-foreground">{selectedCount}</span> марок
              вместе со всеми их коллекциями и товарами. Это действие необратимо.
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
