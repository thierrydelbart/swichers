// URL format "2025-26" ↔ API/DB format "2025/26"
const URL_SEASON = /^\d{4}-\d{2}$/

export function toUrlSeason(season: string): string {
  return season.replace('/', '-')
}

export function fromUrlSeason(param: string | null): string | null {
  return param && URL_SEASON.test(param) ? param.replace('-', '/') : null
}

export function withSeason(to: string, season: string | null): string {
  if (!season) return to
  const [path, query = ''] = to.split('?')
  const params = new URLSearchParams(query)
  params.set('season', toUrlSeason(season))
  return `${path}?${params.toString()}`
}
