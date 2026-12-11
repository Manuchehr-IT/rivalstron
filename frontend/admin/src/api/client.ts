import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { clearAccessToken, getAccessToken, setAccessToken } from "@/lib/auth"
import { handle422 } from "@/lib/api-errors"
import type { AuthResponse } from "@/types/auth"

/** Converts a server-relative path (e.g. /storage/…) to a full URL using the API origin. */
export function resolveStorageUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (path.startsWith("http://") || path.startsWith("https://")) return path
  const base = (import.meta.env.VITE_API_URL as string | undefined) ?? ""
  return `${base}${path}`
}

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/v1`,
  // Отправляет/принимает httpOnly refresh_token cookie — без этого браузер молча отбрасывает
  // Set-Cookie кросс-origin ответа (admin.<domain> ↔ api.<domain>) и не шлёт cookie обратно.
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  paramsSerializer: (params) => {
    const parts: string[] = []
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue
      if (Array.isArray(value)) {
        for (const v of value) parts.push(`${key}=${encodeURIComponent(v)}`)
      } else {
        parts.push(`${key}=${encodeURIComponent(value as string)}`)
      }
    }
    return parts.join("&")
  },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const access_token = getAccessToken()

  if (access_token) {
    config.headers.Authorization = `Bearer ${access_token}`
  }

  config.headers['ngrok-skip-browser-warning'] = 'true'

  return config
})

// Общий in-flight промис, чтобы несколько параллельных 401 вызывали один refresh, а не по одному на каждый.
let refreshPromise: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    // Raw axios.post, не через `api` — иначе повторный вызов пройдёт через те же интерцепторы
    // и зациклится сам на себя при следующем 401. Тело пустое — refresh_token едет как httpOnly
    // cookie (withCredentials), а не в JSON, так что JS до него вообще не дотягивается.
    refreshPromise = axios
      .post<AuthResponse>(`${import.meta.env.VITE_API_URL}/v1/auth/refresh`, undefined, { withCredentials: true })
      .then((response) => {
        setAccessToken(response.data.access_token)
        return response.data.access_token
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    // Только мутации логина — не /auth/me: он тоже лежит под /auth и как раз должен уметь
    // триггерить silent-refresh (useMe гоняет его на каждой навигации/проверке сессии).
    const isAuthMutationEndpoint = ["/auth/login", "/auth/refresh", "/auth/logout"].some(
      (path) => originalRequest?.url?.includes(path)
    )

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthMutationEndpoint) {
      originalRequest._retry = true
      try {
        const token = await refreshAccessToken()
        originalRequest.headers.set("Authorization", `Bearer ${token}`)
        return api(originalRequest)
      } catch {
        clearAccessToken()
        console.log("Ошибка авторизации [api.interceptors.response.use]")
        return Promise.reject(error)
      }
    }

    if (error.response?.status === 401) {
      clearAccessToken()
      console.log("Ошибка авторизации [api.interceptors.response.use]")
    }

    handle422(error)
    return Promise.reject(error)
  }
)
