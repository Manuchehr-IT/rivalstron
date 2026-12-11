import { Eye, EyeOff, ExternalLink, Pencil, Trash2 } from "lucide-react"
import type { Table } from "@tanstack/react-table"
import { DataTableRowActions } from "@/components/data-table/data-table-row-actions"
import type { Collection } from "@/pages/collections/types"

export function CollectionRowActions({ table, row }: { table: Table<Collection>; row: Collection }) {
  const { onOpen, onEdit, onDelete, onToggle } = table.options.meta ?? {}

  return (
    <DataTableRowActions
      actions={[
        { label: "Открыть", icon: ExternalLink, onClick: () => onOpen?.(row) },
        { label: "Редактировать", icon: Pencil, onClick: () => onEdit?.(row) },
        row.is_visible
          ? { label: "Скрыть", icon: EyeOff, onClick: () => onToggle?.(row, false) }
          : { label: "Показать", icon: Eye, onClick: () => onToggle?.(row, true) },
        { label: "Удалить", icon: Trash2, variant: "destructive", separatorBefore: true, onClick: () => onDelete?.(row) },
      ]}
    />
  )
}
