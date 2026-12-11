import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Search, Star, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface ImageSortItemProps {
  id: string
  src: string
  alt?: string
  isMain?: boolean
  onOpen: () => void
  onRemove: () => void
}

export function ImageSortItem({ id, src, alt, isMain, onOpen, onRemove }: ImageSortItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative aspect-square overflow-hidden rounded-md border"
    >
      <button type="button" className="block h-full w-full cursor-zoom-in" onClick={onOpen}>
        <img src={src} alt={alt ?? ""} className="h-full w-full object-cover" />
      </button>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
        <Search className="size-5 text-white" />
      </div>
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="absolute left-1 top-1 flex size-6 cursor-grab items-center justify-center rounded-sm bg-black/50 text-white opacity-0 transition-opacity active:cursor-grabbing group-hover:opacity-100"
      >
        <GripVertical className="size-3.5" />
      </button>
      <Button
        type="button"
        variant="destructive"
        size="icon-sm"
        className="absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={onRemove}
      >
        <X className="size-3.5" />
      </Button>
      {isMain && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="absolute bottom-1 left-1 flex items-center gap-1 rounded-sm bg-black/60 px-1.5 py-0.5 text-white"
            >
              <Star className="size-3 fill-current" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">
            Главное изображение — всегда отображается в превью товара
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
