import { useRef } from "react"
import { toast } from "sonner"
import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import { ZoomableImage } from "@/components/zoomable-image"
import { Button } from "@/components/ui/button"
import { resolveStorageUrl } from "@/api/client"
import { getErrorMessage } from "@/lib/api-error"
import { ALLOWED_IMAGE_ACCEPT, isAllowedImageType } from "@/lib/image"
import { useRemoveSiteImage, useUploadSiteImage } from "@/pages/settings/hooks/use-site-image"
import { SITE_IMAGE_GROUPS, type SiteImageGroup } from "@/pages/settings/types"

const MAX_SIZE = 8 * 1024 * 1024

type SlotConfig = SiteImageGroup["slots"][number]

function SiteImageSlot({ config, url }: { config: SlotConfig; url: string | undefined }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadSiteImage()
  const remove = useRemoveSiteImage()
  const isPending = upload.isPending || remove.isPending

  const handleFile = async (file: File) => {
    if (!isAllowedImageType(file)) {
      toast.error("Можно загрузить только изображение (JPEG, PNG или WebP)")
      return
    }
    if (file.size > MAX_SIZE) {
      toast.error("Файл больше 8 МБ")
      return
    }
    try {
      await upload.mutateAsync({ slot: config.slot, file })
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleRemove = async () => {
    try {
      await remove.mutateAsync(config.slot)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const previewUrl = resolveStorageUrl(url)

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <div className="relative flex h-44 items-center justify-center bg-muted/60">
        {previewUrl ? (
          <ZoomableImage src={previewUrl} alt={config.label} imgClassName="object-contain" title={config.label} />
        ) : (
          <div className="flex flex-col items-center gap-1.5 px-4 text-center text-muted-foreground">
            <ImagePlus className="size-6" />
            {config.fallbackNote && <p className="text-xs">{config.fallbackNote}</p>}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-0.5">
          <p className="text-sm font-medium leading-snug">{config.label}</p>
          <p className="text-xs text-muted-foreground">{config.hint}</p>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            disabled={isPending}
            onClick={() => inputRef.current?.click()}
          >
            {upload.isPending ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {previewUrl ? "Заменить" : "Загрузить"}
          </Button>
          {previewUrl && (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="text-destructive"
              title="Удалить"
              aria-label="Удалить"
              disabled={isPending}
              onClick={handleRemove}
            >
              {remove.isPending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void handleFile(file)
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}

/** Картинки сохраняются сразу при загрузке/удалении, независимо от кнопки «Сохранить» у формы контактов. */
export function SiteImagesEditor({ images }: { images: Record<string, string> }) {
  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">Картинки сохраняются сразу после загрузки или удаления.</p>
      {SITE_IMAGE_GROUPS.map((group) => (
        <div key={group.title} className="space-y-4">
          <h3 className="text-sm font-semibold">{group.title}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.slots.map((config) => (
              <SiteImageSlot key={config.slot} config={config} url={images[config.slot]} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
