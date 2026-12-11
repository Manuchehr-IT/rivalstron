import { SITE_NAME } from "@/lib/site-info"

interface SeoProps {
  title: string
  description?: string
}

/** React 19 хостит <title>/<meta> в <head> автоматически из любого места дерева —
 * отдельный провайдер (react-helmet и т.п.) не нужен. */
export function Seo({ title, description }: SeoProps) {
  const fullTitle = title === SITE_NAME ? title : `${title} — ${SITE_NAME}`

  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
    </>
  )
}
