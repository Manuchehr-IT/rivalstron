import { useRef } from "react"
import { toast } from "sonner"
import { ImagePlus, Loader2, X } from "lucide-react"
import { ZoomableImage } from "@/components/zoomable-image"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { resolveStorageUrl } from "@/api/client"
import { getErrorMessage } from "@/lib/api-error"
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageType } from "@/lib/image"
import { useUploadImage } from "@/pages/brands/hooks/use-upload-image"
import { useRemoveImage } from "@/pages/brands/hooks/use-remove-image"

interface BrandImageEditorProps {
  brandId: string
  imageUrl: string | null
}

export function BrandImageEditor({ brandId, imageUrl }: BrandImageEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadImage()
  const remove = useRemoveImage()

  const handleFile = async (file: File) => {
    if (!isAllowedImageType(file)) {
      toast.error("Можно загрузить только изображение (JPEG, PNG или WebP)")
      return
    }
    try {
      await upload.mutateAsync({ brandId, file })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleRemove = async () => {
    try {
      await remove.mutateAsync(brandId)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const isPending = upload.isPending || remove.isPending

  return (
    <div className="space-y-2">
      <Label>Изображение</Label>
      <div className="flex items-center gap-3">
        <div className="group relative size-20 shrink-0 overflow-hidden rounded-md border bg-muted">
          {imageUrl ? (
            <>
              <ZoomableImage src={resolveStorageUrl(imageUrl) ?? imageUrl} title="Изображение марки" />
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                className="absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100"
                disabled={isPending}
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
          disabled={isPending}
          onClick={() => inputRef.current?.click()}
        >
          {isPending ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {imageUrl ? "Заменить" : "Загрузить"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}
