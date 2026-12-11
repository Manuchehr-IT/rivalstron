import { ZoomableImage } from "@/components/zoomable-image"
import { type ColumnDef } from "@tanstack/react-table"
import { Eye, EyeOff, ImageOff } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { DataTableSortableHeader } from "@/components/data-table/data-table-sortable-header"
import { PriorityCell } from "@/components/data-table/priority-cell"
import { resolveStorageUrl } from "@/api/client"
import { ProductRowActions } from "@/pages/products/row-actions"
import type { Product } from "@/pages/products/types"

interface ColumnsOptions {
  brandNameById: Record<string, string>
}

export function createColumns({ brandNameById }: ColumnsOptions): ColumnDef<Product>[] {
  return [
    {
      id: "select",
      size: 40,
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label="Select all"
          className="rounded-lg"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          onClick={(e) => e.stopPropagation()}
          aria-label="Select row"
          className="rounded-lg"
        />
      ),
    },
    {
      id: "image",
      size: 56,
      enableSorting: false,
      enableHiding: false,
      header: "",
      cell: ({ row }) => {
        const url = resolveStorageUrl(row.original.images[0]?.url)
        return (
          <div className="flex size-9 items-center justify-center overflow-hidden rounded-md border bg-muted">
            {url ? (
              <ZoomableImage
                src={url}
                iconClassName="size-4"
                title="Фотографии товара"
                gallery={row.original.images.map((image) => ({
                  id: image.id,
                  src: resolveStorageUrl(image.url) ?? image.url,
                  alt: image.alt,
                }))}
              />
            ) : (
              <ImageOff className="size-4 text-muted-foreground" />
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "name",
      size: 220,
      meta: { label: "Название" },
      enableHiding: false,
      header: ({ column }) => <DataTableSortableHeader column={column} title="Название" />,
      cell: ({ row }) => (
        <div className="font-medium truncate max-w-[220px]">{row.original.name}</div>
      ),
    },
    {
      id: "brand",
      size: 160,
      meta: { label: "Марка" },
      enableSorting: false,
      header: "Марка",
      cell: ({ row }) => (
        <div className="truncate max-w-[160px]">{brandNameById[row.original.brand_id] ?? "—"}</div>
      ),
    },
    {
      id: "priority",
      size: 112,
      enableSorting: false,
      enableHiding: false,
      header: "Приоритет",
      cell: ({ row, table }) => {
        const priority = table.options.meta?.priority
        if (!priority) return null
        return (
          <PriorityCell
            priority={row.original.priority}
            pending={priority.pending}
            onChange={(value) => priority.onChange(row.original, value)}
          />
        )
      },
    },
    {
      accessorKey: "is_visible",
      size: 130,
      meta: { label: "Видимость" },
      enableSorting: true,
      header: ({ column }) => <DataTableSortableHeader column={column} title="Видимость" />,
      cell: ({ row }) =>
        row.original.is_visible ? (
          <Badge variant="outline" className="rounded-lg bg-green-200/30 text-green-600 border-green-300 dark:text-green-100 gap-1">
            <Eye className="size-3" /> Видимый
          </Badge>
        ) : (
          <Badge variant="outline" className="rounded-lg bg-gray-200/30 text-gray-600 border-gray-300 dark:text-gray-100 gap-1">
            <EyeOff className="size-3" /> Скрытый
          </Badge>
        ),
    },
    {
      accessorKey: "created_at",
      size: 155,
      meta: { label: "Создан" },
      enableSorting: true,
      header: ({ column }) => <DataTableSortableHeader column={column} title="Создан" />,
      cell: ({ row }) =>
        new Date(row.original.created_at).toLocaleString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
    {
      id: "actions",
      size: 48,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row, table }) => (
        <div className="flex justify-end pr-1">
          <ProductRowActions table={table} row={row.original} />
        </div>
      ),
    },
  ]
}
