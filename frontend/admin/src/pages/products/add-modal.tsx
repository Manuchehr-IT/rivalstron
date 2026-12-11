import { useEffect, useState } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { getErrorMessage } from "@/lib/api-error"
import { scrollToFirstError, useScrollIntoViewOnChange } from "@/lib/scroll-to-error"
import { ProductFormFields } from "@/pages/products/product-form"
import { StagedImagesEditor, type StagedImage } from "@/pages/products/staged-images-editor"
import { VariantsTableEditor } from "@/pages/products/variants-table-editor"
import { productSchema, type ProductFormValues } from "@/pages/products/schema"
import { useCreate } from "@/pages/products/hooks/use-create"
import { useUploadImage } from "@/pages/products/hooks/use-upload-image"
import { EMPTY_VARIANTS_TABLE, pruneEmptyVariantRows, type VariantsTable } from "@/pages/products/types"

const DEFAULT_VALUES: ProductFormValues = {
  brand_id: "",
  name: "",
  short_description: "",
  long_description: "",
  is_visible: true,
}
const CONFLICT_MESSAGE = "Товар с таким названием уже существует"

interface AddProductModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddProductModal({ open, onOpenChange }: AddProductModalProps) {
  const create = useCreate()
  const uploadImage = useUploadImage()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)
  const [stagedImages, setStagedImages] = useState<StagedImage[]>([])
  const [variants, setVariants] = useState<VariantsTable>(EMPTY_VARIANTS_TABLE)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (open) {
      form.reset(DEFAULT_VALUES)
      setError(null)
      setStagedImages([])
      setVariants(EMPTY_VARIANTS_TABLE)
    }
  }, [open, form])

  const handleSubmit = async (values: ProductFormValues) => {
    setError(null)
    try {
      const product = await create.mutateAsync({
        brand_id: values.brand_id,
        name: values.name,
        short_description: values.short_description || null,
        long_description: values.long_description || null,
        variants: pruneEmptyVariantRows(variants),
        is_visible: values.is_visible,
      })

      // последовательно: бэкенд пересохраняет весь список изображений при каждом добавлении
      let uploadFailCount = 0
      for (const staged of stagedImages) {
        try {
          await uploadImage.mutateAsync({ productId: product.id, file: staged.file })
        } catch {
          uploadFailCount += 1
        }
      }

      onOpenChange(false)
      if (uploadFailCount > 0) {
        toast.warning(`Товар «${values.name}» создан, но ${uploadFailCount} фото не удалось загрузить`)
      } else {
        toast.success(`Товар «${values.name}» создан`)
      }
    } catch (err) {
      setError(getErrorMessage(err, { conflict: CONFLICT_MESSAGE }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md flex flex-col p-0 gap-0">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-4 border-b">
          <DialogTitle>Добавить товар</DialogTitle>
          <DialogDescription>Укажите марку и описание товара</DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form id="add-product-form" onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)}>
            <div className="px-6 py-5 max-h-[60vh] overflow-y-auto space-y-4">
              <ProductFormFields />
              <VariantsTableEditor value={variants} onChange={setVariants} />
              <StagedImagesEditor images={stagedImages} onChange={setStagedImages} />
              {error && <p ref={errorRef} className="text-sm text-destructive text-center">{error}</p>}
            </div>

            <div className="shrink-0 px-6 py-4 border-t">
              <Button type="submit" size="lg" className="w-full" disabled={create.isPending}>
                {create.isPending ? "Создание..." : "Добавить товар"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
