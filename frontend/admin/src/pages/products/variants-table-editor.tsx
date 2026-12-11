import { useState } from "react"
import { toast } from "sonner"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { restrictToHorizontalAxis, restrictToVerticalAxis } from "@dnd-kit/modifiers"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Plus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import type { VariantsTable } from "@/pages/products/types"

interface SortableColumnHeaderProps {
  column: string
  isEditing: boolean
  editingValue: string
  onStartEdit: () => void
  onEditingValueChange: (value: string) => void
  onCommitEdit: () => void
  onCancelEdit: () => void
  onRequestRemove: () => void
}

function SortableColumnHeader({
  column,
  isEditing,
  editingValue,
  onStartEdit,
  onEditingValueChange,
  onCommitEdit,
  onCancelEdit,
  onRequestRemove,
}: SortableColumnHeaderProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: column })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <th ref={setNodeRef} style={style} className="whitespace-nowrap px-2 py-1.5 text-left font-medium">
      <div className="flex items-center gap-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="shrink-0 cursor-grab text-muted-foreground/60 hover:text-muted-foreground active:cursor-grabbing"
          aria-label="Переместить столбец"
        >
          <GripVertical className="size-3.5" />
        </button>
        {isEditing ? (
          <input
            autoFocus
            value={editingValue}
            onChange={(e) => onEditingValueChange(e.target.value)}
            onBlur={onCommitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                onCommitEdit()
              }
              if (e.key === "Escape") {
                e.preventDefault()
                onCancelEdit()
              }
            }}
            className="h-6 w-full min-w-0 rounded border border-input bg-background px-1 text-sm"
          />
        ) : (
          <button
            type="button"
            onClick={onStartEdit}
            className="min-w-0 truncate text-left hover:underline"
            title="Переименовать"
          >
            {column}
          </button>
        )}
        <button
          type="button"
          onClick={onRequestRemove}
          className="shrink-0 cursor-pointer text-muted-foreground hover:text-destructive"
          aria-label="Удалить столбец"
        >
          <X className="size-3" />
        </button>
      </div>
    </th>
  )
}

interface SortableVariantRowProps {
  rowId: string
  columns: string[]
  cells: Record<string, string>
  onCellChange: (column: string, value: string) => void
  onRemove: () => void
  /** Пока в шапке вводится название нового столбца, в строке резервируем под него пустую ячейку. */
  hasDraftColumn: boolean
}

function SortableVariantRow({ rowId, columns, cells, onCellChange, onRemove, hasDraftColumn }: SortableVariantRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: rowId })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <tr ref={setNodeRef} style={style} className="border-b last:border-0">
      <td className="w-6 p-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex size-6 cursor-grab items-center justify-center text-muted-foreground/60 hover:text-muted-foreground active:cursor-grabbing"
          aria-label="Переместить вариант"
        >
          <GripVertical className="size-3.5" />
        </button>
      </td>
      {columns.map((column) => (
        <td key={column} className="p-1">
          <Input value={cells[column] ?? ""} onChange={(e) => onCellChange(column, e.target.value)} className="h-8" />
        </td>
      ))}
      {hasDraftColumn && <td className="p-1" />}
      <td className="p-1">
        <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove}>
          <Trash2 className="size-3.5 text-destructive" />
        </Button>
      </td>
    </tr>
  )
}

interface VariantsTableEditorProps {
  value: VariantsTable
  onChange: (value: VariantsTable) => void
}

export function VariantsTableEditor({ value, onChange }: VariantsTableEditorProps) {
  // null — новый столбец не добавляется; строка — название вводится прямо в шапке таблицы
  const [draftColumn, setDraftColumn] = useState<string | null>(null)
  const [editingColumn, setEditingColumn] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState("")
  const [columnPendingDelete, setColumnPendingDelete] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const commitDraftColumn = () => {
    const name = (draftColumn ?? "").trim()
    setDraftColumn(null)
    if (!name) return
    if (value.columns.includes(name)) {
      toast.error(`Атрибут «${name}» уже есть в таблице`)
      return
    }
    onChange({
      columns: [...value.columns, name],
      rows: value.rows.map((row) => ({ ...row, cells: { ...row.cells, [name]: "" } })),
    })
  }

  const removeColumn = (name: string) => {
    onChange({
      columns: value.columns.filter((column) => column !== name),
      rows: value.rows.map((row) => {
        const cells = { ...row.cells }
        delete cells[name]
        return { ...row, cells }
      }),
    })
  }

  // Удаление столбца стирает данные в нём у всех строк разом — если там что-то уже заполнено,
  // спрашиваем подтверждение; для пустого столбца (например, только что созданного по ошибке)
  // лишний диалог только мешает.
  const requestRemoveColumn = (name: string) => {
    const hasData = value.rows.some((row) => (row.cells[name] ?? "").trim() !== "")
    if (hasData) setColumnPendingDelete(name)
    else removeColumn(name)
  }

  const startEditColumn = (name: string) => {
    setEditingColumn(name)
    setEditingValue(name)
  }

  const commitEditColumn = () => {
    const oldName = editingColumn
    setEditingColumn(null)
    if (oldName === null) return
    const newName = editingValue.trim()
    if (!newName || newName === oldName) return
    if (value.columns.includes(newName)) {
      toast.error(`Атрибут «${newName}» уже есть в таблице`)
      return
    }
    onChange({
      columns: value.columns.map((column) => (column === oldName ? newName : column)),
      rows: value.rows.map((row) => {
        const cells = { ...row.cells }
        cells[newName] = cells[oldName] ?? ""
        delete cells[oldName]
        return { ...row, cells }
      }),
    })
  }

  const addRow = () => {
    const cells = Object.fromEntries(value.columns.map((column) => [column, ""]))
    onChange({ ...value, rows: [...value.rows, { id: crypto.randomUUID(), cells }] })
  }

  const removeRow = (id: string) => {
    onChange({ ...value, rows: value.rows.filter((row) => row.id !== id) })
  }

  const setCell = (rowId: string, column: string, cellValue: string) => {
    onChange({
      ...value,
      rows: value.rows.map((row) =>
        row.id === rowId ? { ...row, cells: { ...row.cells, [column]: cellValue } } : row
      ),
    })
  }

  const handleColumnDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = value.columns.indexOf(active.id as string)
    const newIndex = value.columns.indexOf(over.id as string)
    onChange({ ...value, columns: arrayMove(value.columns, oldIndex, newIndex) })
  }

  const handleRowDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = value.rows.findIndex((row) => row.id === active.id)
    const newIndex = value.rows.findIndex((row) => row.id === over.id)
    onChange({ ...value, rows: arrayMove(value.rows, oldIndex, newIndex) })
  }

  return (
    <div className="space-y-2">
      <Label>Варианты</Label>

      {(value.columns.length > 0 || draftColumn !== null) && (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleColumnDragEnd}
              modifiers={[restrictToHorizontalAxis]}
            >
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="w-6" />
                  <SortableContext items={value.columns} strategy={horizontalListSortingStrategy}>
                    {value.columns.map((column) => (
                      <SortableColumnHeader
                        key={column}
                        column={column}
                        isEditing={editingColumn === column}
                        editingValue={editingValue}
                        onStartEdit={() => startEditColumn(column)}
                        onEditingValueChange={setEditingValue}
                        onCommitEdit={commitEditColumn}
                        onCancelEdit={() => setEditingColumn(null)}
                        onRequestRemove={() => requestRemoveColumn(column)}
                      />
                    ))}
                  </SortableContext>
                  {draftColumn !== null && (
                    <th className="px-2 py-1.5">
                      <input
                        autoFocus
                        value={draftColumn}
                        placeholder="Название, напр. Объём"
                        onChange={(e) => setDraftColumn(e.target.value)}
                        onBlur={commitDraftColumn}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            commitDraftColumn()
                          }
                          if (e.key === "Escape") {
                            e.preventDefault()
                            setDraftColumn(null)
                          }
                        }}
                        className="h-6 w-40 rounded border border-input bg-background px-1 text-sm font-normal"
                      />
                    </th>
                  )}
                  <th className="w-8 px-1">
                    {draftColumn === null && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Добавить столбец"
                        aria-label="Добавить столбец"
                        onClick={() => setDraftColumn("")}
                      >
                        <Plus className="size-4" />
                      </Button>
                    )}
                  </th>
                </tr>
              </thead>
            </DndContext>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleRowDragEnd}
              modifiers={[restrictToVerticalAxis]}
            >
              <tbody>
                <SortableContext items={value.rows.map((row) => row.id)} strategy={verticalListSortingStrategy}>
                  {value.rows.map((row) => (
                    <SortableVariantRow
                      key={row.id}
                      rowId={row.id}
                      columns={value.columns}
                      cells={row.cells}
                      onCellChange={(column, cellValue) => setCell(row.id, column, cellValue)}
                      onRemove={() => removeRow(row.id)}
                      hasDraftColumn={draftColumn !== null}
                    />
                  ))}
                </SortableContext>
              </tbody>
            </DndContext>
          </table>
        </div>
      )}

      <div className="flex items-center gap-2">
        {value.columns.length === 0 && draftColumn === null && (
          <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setDraftColumn("")}>
            <Plus className="size-4" />
            Столбец
          </Button>
        )}
        {value.columns.length > 0 && (
          <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={addRow}>
            <Plus className="size-4" />
            Вариант
          </Button>
        )}
      </div>

      <AlertDialog open={columnPendingDelete !== null} onOpenChange={(open) => !open && setColumnPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить атрибут «{columnPendingDelete}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Значения этого атрибута заполнены хотя бы у одного варианта — они будут удалены у всех
              вариантов сразу. Это действие необратимо.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (columnPendingDelete) removeColumn(columnPendingDelete)
                setColumnPendingDelete(null)
              }}
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
