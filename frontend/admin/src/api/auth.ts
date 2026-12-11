import { api } from "./client"
import type { AuthResponse, LoginRequest, MeResponse } from "@/types/auth"

export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>("/auth/login", data),
  // Тело не нужно — refresh_token едет как httpOnly cookie (withCredentials в api/client.ts).
  logout: () => api.post<void>("/auth/logout"),
  me: (): Promise<MeResponse> => api.get<MeResponse>("/auth/me").then((r) => r.data),
}
