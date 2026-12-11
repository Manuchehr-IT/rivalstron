export type LoginRequest = {
  username: string
  password: string
}

export type AuthResponse = {
  access_token: string
}

export type MeResponse = {
  username: string
}
