import { useState, type ReactNode } from "react"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable"
import { ImageSortItem } from "@/pages/products/image-sort-item"
import { ImageLightbox } from "@/pages/products/image-lightbox"

export interface SortableImage {
  id: string
  src: string
  alt?: string | null
}

interface ImageSortableGridProps {
  items: SortableImage[]
  onReorder: (nextIds: string[]) => void
  onRemove: (id: string) => void
  /** Плитки после изображений в той же сетке — например, превью файлов, которые ещё загружаются. */
  trailing?: ReactNode
}

export function ImageSortableGrid({ items, onReorder, onRemove, trailing }: ImageSortableGridProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  if (items.length === 0 && !trailing) return null

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex((item) => item.id === active.id)
    const newIndex = items.findIndex((item) => item.id === over.id)
    onReorder(arrayMove(items, oldIndex, newIndex).map((item) => item.id))
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} autoScroll={false}>
        <SortableContext items={items.map((item) => item.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-4 gap-2">
            {items.map((item, index) => (
              <ImageSortItem
                key={item.id}
                id={item.id}
                src={item.src}
                alt={item.alt ?? undefined}
                isMain={index === 0}
                onOpen={() => setOpenIndex(index)}
                onRemove={() => onRemove(item.id)}
              />
            ))}
            {trailing}
          </div>
        </SortableContext>
      </DndContext>
      <ImageLightbox images={items} openIndex={openIndex} onOpenChange={setOpenIndex} />
    </>
  )
}
