import { useEffect, useRef } from "react"
import { toast } from "sonner"
import { ImagePlus, X } from "lucide-react"
import { ZoomableImage } from "@/components/zoomable-image"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageType } from "@/lib/image"

export interface StagedBrandImage {
  file: File
  previewUrl: string
}

interface StagedBrandImageEditorProps {
  image: StagedBrandImage | null
  onChange: (image: StagedBrandImage | null) => void
}

export function StagedBrandImageEditor({ image, onChange }: StagedBrandImageEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // ревокируем object URL превью только при полном размонтировании редактора (не на каждое изменение)
  const imageRef = useRef(image)
  useEffect(() => {
    imageRef.current = image
  }, [image])
  useEffect(() => {
    return () => {
      if (imageRef.current) URL.revokeObjectURL(imageRef.current.previewUrl)
    }
  }, [])

  const handleSelect = (file: File) => {
    if (!isAllowedImageType(file)) {
      toast.error("Можно загрузить только изображение (JPEG, PNG или WebP)")
      return
    }
    if (image) URL.revokeObjectURL(image.previewUrl)
    onChange({ file, previewUrl: URL.createObjectURL(file) })
  }

  const handleRemove = () => {
    if (image) URL.revokeObjectURL(image.previewUrl)
    onChange(null)
  }

  return (
    <div className="space-y-2">
      <Label>Изображение</Label>
      <div className="flex items-center gap-3">
        <div className="group relative size-20 shrink-0 overflow-hidden rounded-md border bg-muted">
          {image ? (
            <>
              <ZoomableImage src={image.previewUrl} title="Изображение марки" />
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                className="absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={handleRemove}
              >
                <X className="size-3.5" />
              </Button>
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImagePlus className="size-5" />
            </div>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus className="size-4" />
          {image ? "Заменить" : "Выбрать фото"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleSelect(file)
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}
