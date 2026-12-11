import { useEffect, useRef } from "react"
import { useIsFetching } from "@tanstack/react-query"
import LoadingBar, { type LoadingBarRef } from "react-top-loading-bar"

/**
 * Тонкая полоска загрузки сверху экрана — как в shadcn-admin demo. Дёргается от
 * useIsFetching() (глобальный счётчик активных GET-запросов React Query), поэтому
 * реагирует и на переход между разделами сайдбара (новая страница монтирует свой
 * useQuery), и на фильтры/сортировку/пагинацию таблиц — всё это одни и те же запросы.
 */
export function TopLoadingBar() {
  const ref = useRef<LoadingBarRef>(null)
  const isFetching = useIsFetching()

  useEffect(() => {
    if (isFetching > 0) ref.current?.continuousStart()
    else ref.current?.complete()
  }, [isFetching])

  return (
    <LoadingBar
      ref={ref}
      color="var(--muted-foreground)"
      height={2}
      shadow
    />
  )
}
