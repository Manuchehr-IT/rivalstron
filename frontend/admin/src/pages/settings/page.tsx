import { useEffect, useRef, useState } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { getErrorMessage } from "@/lib/api-error"
import { scrollToFirstError, useScrollIntoViewOnChange } from "@/lib/scroll-to-error"
import { extractMapEmbedUrl, settingsSchema, type SettingsFormValues } from "@/pages/settings/schema"
import { SiteImagesEditor } from "@/pages/settings/site-images-editor"
import { SocialLinksEditor } from "@/pages/settings/social-links-editor"
import { useSettings } from "@/pages/settings/hooks/use-settings"
import { useUpdate } from "@/pages/settings/hooks/use-update"

export function SettingsPage() {
  const settings = useSettings()
  const update = useUpdate()
  const [error, setError] = useState<string | null>(null)
  const errorRef = useScrollIntoViewOnChange(error)

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    mode: "onTouched",
    defaultValues: {
      phone: "",
      email: "",
      address: "",
      address_note: "",
      map_embed_url: "",
      socials: [],
    },
  })
  const errors = form.formState.errors

  // Картинки сайта меняют тот же запрос ["settings"] — без этой проверки загрузка фото сбрасывала бы
  // несохранённые правки в полях контактов. Форму пересобираем, только если изменились сами поля формы.
  const syncedValues = useRef("")
  useEffect(() => {
    if (!settings.data) return
    const values = {
      phone: settings.data.phone,
      email: settings.data.email ?? "",
      address: settings.data.address,
      address_note: settings.data.address_note ?? "",
      map_embed_url: settings.data.map_embed_url ?? "",
      socials: settings.data.socials,
    }
    const key = JSON.stringify(values)
    if (key === syncedValues.current) return
    syncedValues.current = key
    form.reset(values)
    setError(null)
  }, [settings.data, form])

  const handleSubmit = async (values: SettingsFormValues) => {
    setError(null)
    try {
      await update.mutateAsync({
        phone: values.phone,
        email: values.email || null,
        address: values.address,
        address_note: values.address_note || null,
        map_embed_url: extractMapEmbedUrl(values.map_embed_url) || null,
        socials: values.socials,
      })
      toast.success("Настройки сохранены")
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (settings.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Загрузка...
      </div>
    )
  }

  if (settings.isError) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Не удалось загрузить настройки</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Настройки</h2>
        <p className="text-muted-foreground">Контакты и реквизиты, которые видят посетители магазина</p>
      </div>

      <Tabs defaultValue="contacts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="contacts">Контакты</TabsTrigger>
          <TabsTrigger value="images">Изображения</TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="max-w-2xl">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit, scrollToFirstError)} className="space-y-6">
            <Card>
              <CardContent className="space-y-4">
                <div className="space-y-1.5" id="field-phone">
                  <Label htmlFor="settings-phone">Телефон <span className="text-destructive" aria-hidden="true">*</span></Label>
                  <Input id="settings-phone" placeholder="+7 000 000-00-00" {...form.register("phone")} />
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                </div>

                <div className="space-y-1.5" id="field-email">
                  <Label htmlFor="settings-email">Email</Label>
                  <Input id="settings-email" type="email" placeholder="info@rivalstron.com" {...form.register("email")} />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>

                <div className="space-y-1.5" id="field-address">
                  <Label htmlFor="settings-address">Адрес <span className="text-destructive" aria-hidden="true">*</span></Label>
                  <Input id="settings-address" {...form.register("address")} />
                  {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="settings-address-note">Уточнение адреса</Label>
                  <Input id="settings-address-note" placeholder="Магазин и склад" {...form.register("address_note")} />
                </div>

                <div className="space-y-1.5" id="field-map_embed_url">
                  <Label htmlFor="settings-map-embed-url">Карта Google Maps</Label>
                  <Textarea
                    id="settings-map-embed-url"
                    rows={3}
                    placeholder='<iframe src="https://www.google.com/maps/embed?pb=..."></iframe>'
                    {...form.register("map_embed_url")}
                  />
                  {errors.map_embed_url ? (
                    <p className="text-xs text-destructive">{errors.map_embed_url.message}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Google Maps → Поделиться → Встроить карту → скопируйте код. Если не указано, карта строится по адресу.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <SocialLinksEditor />
              </CardContent>
            </Card>

            {error && <p ref={errorRef} className="text-sm text-destructive text-center">{error}</p>}

            <Button type="submit" size="lg" disabled={update.isPending}>
              {update.isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </FormProvider>
        </TabsContent>

        <TabsContent value="images">
          <Card>
            <CardContent>
              <SiteImagesEditor images={settings.data?.images ?? {}} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
