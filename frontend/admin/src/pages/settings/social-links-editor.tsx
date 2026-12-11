import { useFieldArray, useFormContext } from "react-hook-form"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { SettingsFormValues } from "@/pages/settings/schema"

interface SortableSocialRowProps {
  id: string
  index: number
  onRemove: () => void
}

function SortableSocialRow({ id, index, onRemove }: SortableSocialRowProps) {
  const form = useFormContext<SettingsFormValues>()
  const errors = form.formState.errors
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <div ref={setNodeRef} style={style} className="flex items-start gap-2 rounded-lg border bg-background p-2.5">
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="flex h-9 shrink-0 cursor-grab items-center text-muted-foreground/60 hover:text-muted-foreground active:cursor-grabbing"
        aria-label="Переместить соцсеть"
      >
        <GripVertical className="size-4" />
      </button>
      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Input placeholder="Платформа, напр. Telegram" {...form.register(`socials.${index}.name`)} />
          {errors.socials?.[index]?.name && (
            <p className="text-xs text-destructive">{errors.socials[index]?.name?.message}</p>
          )}
        </div>
        <div className="space-y-1">
          <Input placeholder="Ссылка" {...form.register(`socials.${index}.href`)} />
          {errors.socials?.[index]?.href && (
            <p className="text-xs text-destructive">{errors.socials[index]?.href?.message}</p>
          )}
        </div>
      </div>
      <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" onClick={onRemove}>
        <Trash2 className="size-3.5 text-destructive" />
      </Button>
    </div>
  )
}

export function SocialLinksEditor() {
  const form = useFormContext<SettingsFormValues>()
  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "socials" })
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = fields.findIndex((field) => field.id === active.id)
    const newIndex = fields.findIndex((field) => field.id === over.id)
    move(oldIndex, newIndex)
  }

  return (
    <div className="space-y-3">
      <Label>Соцсети</Label>

      {fields.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={fields.map((field) => field.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2.5">
              {fields.map((field, index) => (
                <SortableSocialRow key={field.id} id={field.id} index={index} onRemove={() => remove(index)} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => append({ name: "", href: "" })}
      >
        <Plus className="size-4" />
        Соцсеть
      </Button>
    </div>
  )
}
