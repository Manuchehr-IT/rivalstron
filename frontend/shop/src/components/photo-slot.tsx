import { cn } from "@/lib/utils"

interface PhotoSlotProps {
  src?: string | null
  alt?: string
  label?: string
  className?: string
}

/** Слот под фото: показывает реальное изображение, если оно есть, иначе — тонированную
 * заглушку с подписью (как в дизайн-макете, пока не все фото загружены). */
export function PhotoSlot({ src, alt = "", label = "Фото", className }: PhotoSlotProps) {
  if (src) {
    return <img src={src} alt={alt} className={cn("object-cover", className)} />
  }
  return (
    <div className={cn("flex items-center justify-center bg-muted p-5 text-center", className)}>
      <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">{label}</div>
    </div>
  )
}
