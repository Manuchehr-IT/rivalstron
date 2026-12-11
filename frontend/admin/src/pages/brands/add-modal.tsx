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
import { BrandFormFields } from "@/pages/brands/brand-form"
import { StagedBrandImageEditor, type StagedBrandImage } from "@/pages/brands/staged-brand-image-editor"
import { brandSchema, type BrandFormValues } from "@/pages/brands/schema"
import { useCreate } from "@/pages/brands/hooks/use-create"
import { useUploadImage } from "@/pages/brands/hooks/use-upload-image"

const DEFAULT_VALUES: BrandFormValues = { name: "", description: "", is_visible: true }
const CONFLICT_MESSAGE = "Марка с таким названием уже существует"

interface AddBrandModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddBrandModal({ open, onOpenChange }: AddBrandModalProps) {
  const create = useCreate()
  const uploadImage = useUploadImage()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)
  const [stagedImage, setStagedImage] = useState<StagedBrandImage | null>(null)

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (open) {
      form.reset(DEFAULT_VALUES)
      setError(null)
      setStagedImage(null)
    }
  }, [open, form])

  const handleSubmit = async (values: BrandFormValues) => {
    setError(null)
    try {
      const brand = await create.mutateAsync({
        name: values.name,
        description: values.description || null,
        is_visible: values.is_visible,
      })

      if (stagedImage) {
        try {
          await uploadImage.mutateAsync({ brandId: brand.id, file: stagedImage.file })
        } catch {
          toast.warning(`Марка «${values.name}» создана, но изображение не удалось загрузить`)
          onOpenChange(false)
          return
        }
      }

      onOpenChange(false)
      toast.success(`Марка «${values.name}» создана`)
    } catch (err) {
      setError(getErrorMessage(err, { conflict: CONFLICT_MESSAGE }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md flex flex-col p-0 gap-0">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-4 border-b">
          <DialogTitle>Добавить марку</DialogTitle>
          <DialogDescription>Укажите название и описание марки</DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form id="add-brand-form" onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)}>
            <div className="px-6 py-5 space-y-4">
              <BrandFormFields />
              <StagedBrandImageEditor image={stagedImage} onChange={setStagedImage} />
              {error && <p ref={errorRef} className="text-sm text-destructive text-center">{error}</p>}
            </div>

            <div className="shrink-0 px-6 py-4 border-t">
              <Button type="submit" size="lg" className="w-full" disabled={create.isPending}>
                {create.isPending ? "Создание..." : "Добавить марку"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
