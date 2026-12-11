import { isAxiosError } from "axios"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // 404 (скрытый/несуществующий товар или марка) повторять бессмысленно — иначе страница
      // «не найдено» появляется только после нескольких секунд повторных запросов.
      retry: (failureCount, error) => !(isAxiosError(error) && error.response?.status === 404) && failureCount < 3,
    },
  },
})

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
