import { type ColumnDef } from "@tanstack/react-table"
import { Eye, EyeOff } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { DataTableSortableHeader } from "@/components/data-table/data-table-sortable-header"
import { PriorityCell } from "@/components/data-table/priority-cell"
import { CollectionRowActions } from "@/pages/collections/row-actions"
import type { Collection } from "@/pages/collections/types"

interface ColumnsOptions {
  brandNameById: Record<string, string>
}

export function createColumns({ brandNameById }: ColumnsOptions): ColumnDef<Collection>[] {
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
      meta: { label: "Создана" },
      enableSorting: true,
      header: ({ column }) => <DataTableSortableHeader column={column} title="Создана" />,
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
          <CollectionRowActions table={table} row={row.original} />
        </div>
      ),
    },
  ]
}
