import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel"

export interface LightboxImage {
  id: string
  src: string
  alt?: string | null
}

interface ImageLightboxProps {
  images: LightboxImage[]
  openIndex: number | null
  onOpenChange: (index: number | null) => void
  title?: string
}

export function ImageLightbox({ images, openIndex, onOpenChange, title = "Просмотр фотографий товара" }: ImageLightboxProps) {
  return (
    <Dialog open={openIndex !== null} onOpenChange={(open) => !open && onOpenChange(null)}>
      <DialogContent hideClose className="w-[calc(100%-2rem)] max-w-3xl p-2">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {openIndex !== null && (
          <Carousel opts={{ startIndex: openIndex, loop: images.length > 1 }}>
            <CarouselContent>
              {images.map((image) => (
                <CarouselItem key={image.id} className="flex items-center justify-center">
                  {/* bg-muted — нейтральная подложка: у товарных фото часто прозрачный фон,
                      а тёмная/чёрная панель диалога сливалась бы с таким же тёмным содержимым
                      картинки, из-за чего само изображение казалось бы "потемневшим". */}
                  <div
                    className="flex max-h-[75vh] w-full cursor-zoom-out items-center justify-center rounded-sm bg-muted"
                    onClick={() => onOpenChange(null)}
                  >
                    <img
                      src={image.src}
                      alt={image.alt ?? ""}
                      className="max-h-[75vh] w-full object-contain"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {images.length > 1 && (
              <>
                <CarouselPrevious />
                <CarouselNext />
              </>
            )}
          </Carousel>
        )}
      </DialogContent>
    </Dialog>
  )
}
