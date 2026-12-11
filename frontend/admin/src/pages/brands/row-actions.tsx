import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react"
import type { Table } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import type { Brand } from "@/pages/brands/types"

export function BrandRowActions({ table, row }: { table: Table<Brand>; row: Brand }) {
  const { onEdit, onDelete, onToggle } = table.options.meta ?? {}

  return (
    <DataTableRowActions
      actions={[
        { label: "Редактировать", icon: Pencil, onClick: () => onEdit?.(row) },
        row.is_visible
          ? { label: "Скрыть", icon: EyeOff, onClick: () => onToggle?.(row, false) }
          : { label: "Показать", icon: Eye, onClick: () => onToggle?.(row, true) },
        { label: "Удалить", icon: Trash2, variant: "destructive", separatorBefore: true, onClick: () => onDelete?.(row) },
      ]}
    />
  )
}
