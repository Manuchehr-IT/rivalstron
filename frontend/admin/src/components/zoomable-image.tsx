import { useState } from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { ImageLightbox, type LightboxImage } from "@/pages/products/image-lightbox"

interface ZoomableImageProps {
  src: string
  alt?: string
  /** Если передано — в просмотре листается вся галерея (src — её первый кадр). */
  gallery?: LightboxImage[]
  imgClassName?: string
  iconClassName?: string
  title?: string
}

/** Картинка, заполняющая родителя: при наведении показывает лупу, по клику открывает просмотр.
 * Родителю нужен `relative`/фиксированный размер — компонент занимает 100% × 100%. */
export function ZoomableImage({ src, alt = "", gallery, imgClassName, iconClassName, title }: ZoomableImageProps) {
  const [open, setOpen] = useState<number | null>(null)
  const images = gallery?.length ? gallery : [{ id: src, src, alt }]

  return (
    <>
      <button
        type="button"
        className="group/zoom relative block h-full w-full cursor-zoom-in"
        aria-label="Увеличить изображение"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(0)
        }}
      >
        <img src={src} alt={alt} className={cn("h-full w-full object-cover", imgClassName)} />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover/zoom:bg-black/25 group-hover/zoom:opacity-100">
          <Search className={cn("size-5 text-white", iconClassName)} />
        </span>
      </button>
      <ImageLightbox images={images} openIndex={open} onOpenChange={setOpen} title={title} />
    </>
  )
}
