export type SocialLink = {
  name: string
  href: string
}

export type Settings = {
  id: string
  phone: string
  email: string | null
  address: string
  address_note: string | null
  map_embed_url: string | null
  images: Record<string, string>
  socials: SocialLink[]
  created_at: string
  updated_at: string
}
