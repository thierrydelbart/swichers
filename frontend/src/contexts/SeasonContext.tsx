/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { API_BASE_URL } from '@/lib/config'
import { fromUrlSeason, toUrlSeason } from '@/lib/season'

interface SeasonState {
  seasons: string[]
  season: string | null
  setSeason: (season: string, options?: { replace?: boolean }) => void
}

export const SeasonContext = createContext<SeasonState | null>(null)

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [seasons, setSeasons] = useState<string[] | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    fetch(`${API_BASE_URL}/seasons`)
      .then((res) => res.json() as Promise<string[]>)
      .then(setSeasons)
      .catch(() => setSeasons([]))
  }, [])

  const season = fromUrlSeason(searchParams.get('season')) ?? seasons?.[0] ?? null

  const setSeason = useCallback(
    (next: string, options?: { replace?: boolean }) => {
      setSearchParams(
        (prev) => {
          prev.set('season', toUrlSeason(next))
          return prev
        },
        { replace: options?.replace },
      )
    },
    [setSearchParams],
  )

  const value = useMemo(
    () => ({ seasons: seasons ?? [], season, setSeason }),
    [seasons, season, setSeason],
  )

  if (!seasons) return null
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
}
