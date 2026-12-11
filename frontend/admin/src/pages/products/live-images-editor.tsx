import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { AlertCircle, ImagePlus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { resolveStorageUrl } from "@/api/client"
import { getErrorMessage } from "@/lib/api-error"
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageType } from "@/lib/image"
import { ImageSortableGrid } from "@/pages/products/image-sortable-grid"
import { useUploadImage } from "@/pages/products/hooks/use-upload-image"
import { useReorderImages } from "@/pages/products/hooks/use-reorder-images"
import { useRemoveImage } from "@/pages/products/hooks/use-remove-image"
import { MAX_PRODUCT_IMAGES, MAX_PRODUCT_IMAGE_SIZE, type ProductImage } from "@/pages/products/types"

interface LiveImagesEditorProps {
  productId: string
  images: ProductImage[]
}

interface PendingUpload {
  key: string
  previewUrl: string
  status: "queued" | "uploading" | "error"
}

export function LiveImagesEditor({ productId, images: initialImages }: LiveImagesEditorProps) {
  const [images, setImages] = useState(initialImages)
  useEffect(() => setImages(initialImages), [initialImages])

  const [pending, setPending] = useState<PendingUpload[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadImage()
  const reorder = useReorderImages()
  const remove = useRemoveImage()

  // Загружаем файлы последовательно: бэкенд пересохраняет весь список изображений
  // продукта при каждом добавлении, параллельные запросы потеряли бы часть фото.
  const handleFiles = async (files: FileList) => {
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

    // Превью всех файлов показываем сразу, до начала загрузки — видно и сколько файлов, и что идёт процесс.
    const batch: PendingUpload[] = accepted.map((file) => ({
      key: crypto.randomUUID(),
      previewUrl: URL.createObjectURL(file),
      status: "queued",
    }))
    setPending((prev) => [...prev, ...batch])
    const patch = (key: string, status: PendingUpload["status"]) =>
      setPending((prev) => prev.map((item) => (item.key === key ? { ...item, status } : item)))
    const drop = (item: PendingUpload) => {
      URL.revokeObjectURL(item.previewUrl)
      setPending((prev) => prev.filter((p) => p.key !== item.key))
    }

    for (const [index, file] of accepted.entries()) {
      const item = batch[index]
      patch(item.key, "uploading")
      try {
        const updated = await upload.mutateAsync({ productId, file })
        setImages(updated.images)
        drop(item)
      } catch (err) {
        toast.error(getErrorMessage(err))
        patch(item.key, "error")
        // ошибку оставляем на плитке на пару секунд, чтобы было видно, какой именно файл не загрузился
        setTimeout(() => drop(item), 4000)
      }
    }
  }

  const activeCount = pending.filter((item) => item.status !== "error").length

  const handleReorder = async (nextIds: string[]) => {
    const previous = images
    const byId = new Map(images.map((image) => [image.id, image]))
    setImages(nextIds.map((id) => byId.get(id)!))
    try {
      const updated = await reorder.mutateAsync({ productId, imageIds: nextIds })
      setImages(updated.images)
    } catch (err) {
      setImages(previous)
      toast.error(getErrorMessage(err))
    }
  }

  const handleRemove = async (imageId: string) => {
    const previous = images
    setImages((prev) => prev.filter((image) => image.id !== imageId))
    try {
      await remove.mutateAsync({ productId, imageId })
    } catch (err) {
      setImages(previous)
      toast.error(getErrorMessage(err))
    }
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
          disabled={upload.isPending || images.length >= MAX_PRODUCT_IMAGES}
          onClick={() => inputRef.current?.click()}
        >
          {upload.isPending ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {upload.isPending && activeCount > 0 ? `Загрузка… (осталось ${activeCount})` : "Добавить фото"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </div>
      <ImageSortableGrid
        items={images.map((image) => ({
          id: image.id,
          src: resolveStorageUrl(image.url) ?? image.url,
          alt: image.alt,
        }))}
        onReorder={handleReorder}
        onRemove={handleRemove}
        trailing={pending.map((item) => (
          <div key={item.key} className="relative aspect-square overflow-hidden rounded-md border bg-muted">
            <img src={item.previewUrl} alt="" className="h-full w-full object-cover opacity-50" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
              {item.status === "error" ? (
                <AlertCircle className="size-6 text-destructive" />
              ) : item.status === "uploading" ? (
                <Loader2 className="size-6 animate-spin" />
              ) : (
                <span className="text-[11px] font-medium">В очереди</span>
              )}
            </div>
          </div>
        ))}
      />
      {images.length === 0 && pending.length === 0 && <p className="text-xs text-muted-foreground">Фотографий пока нет</p>}
    </div>
  )
}
