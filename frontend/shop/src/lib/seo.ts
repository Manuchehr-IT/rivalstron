/** Единственный прод-домен сайта — see CLAUDE.md (DOMAIN=rivalstron.com). Любой другой хост
 * (localhost, staging-поддомен и т.п.) считается "не прод" и не должен индексироваться. */
export const PRODUCTION_HOSTNAME = "rivalstron.com"

export function isProductionHost(): boolean {
  return typeof window !== "undefined" && window.location.hostname === PRODUCTION_HOSTNAME
}
