import { useEffect, useRef } from "react"
import { toast } from "sonner"
import { ImagePlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageType } from "@/lib/image"
import { ImageSortableGrid } from "@/pages/products/image-sortable-grid"
import { MAX_PRODUCT_IMAGES, MAX_PRODUCT_IMAGE_SIZE } from "@/pages/products/types"

export interface StagedImage {
  id: string
  file: File
  previewUrl: string
}

interface StagedImagesEditorProps {
  images: StagedImage[]
  onChange: (images: StagedImage[]) => void
}

export function StagedImagesEditor({ images, onChange }: StagedImagesEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // ревокируем object URL превью только при полном размонтировании редактора (не на каждое изменение списка)
  const imagesRef = useRef(images)
  useEffect(() => {
    imagesRef.current = images
  }, [images])
  useEffect(() => {
    return () => {
      for (const image of imagesRef.current) URL.revokeObjectURL(image.previewUrl)
    }
  }, [])

  const addFiles = (files: FileList) => {
    const incoming = Array.from(files)
    const wrongType = incoming.filter((file) => !isAllowedImageType(file))
    const withAllowedType = incoming.filter((file) => isAllowedImageType(file))
    const oversized = withAllowedType.filter((file) => file.size > MAX_PRODUCT_IMAGE_SIZE)
    const withinSize = withAllowedType.filter((file) => file.size <= MAX_PRODUCT_IMAGE_SIZE)

    const freeSlots = Math.max(0, MAX_PRODUCT_IMAGES - images.length)
    const accepted = withinSize.slice(0, freeSlots)
    const skippedByLimit = withinSize.length - accepted.length

    if (wrongType.length > 0) {
      toast.error(`${wrongType.length === 1 ? "Файл не является" : "Файлы не являются"} изображением (JPEG, PNG, WebP) и не добавлен${wrongType.length === 1 ? "" : "ы"}`)
    }
    if (oversized.length > 0) {
      toast.error(`${oversized.length === 1 ? "Файл" : "Файлы"} больше 5 МБ не добавлен${oversized.length === 1 ? "" : "ы"}`)
    }
    if (skippedByLimit > 0) {
      toast.error(`Можно добавить не более ${MAX_PRODUCT_IMAGES} фото — ${skippedByLimit} файл${skippedByLimit === 1 ? "" : "ов"} не добавлен${skippedByLimit === 1 ? "" : "ы"}`)
    }
    if (accepted.length === 0) return

    const next = accepted.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
    }))
    onChange([...images, ...next])
  }

  const handleReorder = (nextIds: string[]) => {
    const byId = new Map(images.map((image) => [image.id, image]))
    onChange(nextIds.map((id) => byId.get(id)!))
  }

  const handleRemove = (id: string) => {
    const target = images.find((image) => image.id === id)
    if (target) URL.revokeObjectURL(target.previewUrl)
    onChange(images.filter((image) => image.id !== id))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>
          Фотографии
          <span className="ml-1.5 text-xs text-muted-foreground">({images.length}/{MAX_PRODUCT_IMAGES})</span>
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          disabled={images.length >= MAX_PRODUCT_IMAGES}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="size-4" />
          Добавить фото
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </div>
      <ImageSortableGrid
        items={images.map((image) => ({ id: image.id, src: image.previewUrl }))}
        onReorder={handleReorder}
        onRemove={handleRemove}
      />
    </div>
  )
}
