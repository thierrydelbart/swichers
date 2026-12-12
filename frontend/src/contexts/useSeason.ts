import { useCallback, useContext } from 'react'
import { useNavigate, type NavigateOptions } from 'react-router-dom'
import { SeasonContext } from './SeasonContext'
import { withSeason } from '@/lib/season'

export function useSeason() {
  const ctx = useContext(SeasonContext)
  if (!ctx) throw new Error('useSeason must be used within SeasonProvider')
  return ctx
}

export function useSeasonNavigate() {
  const navigate = useNavigate()
  const { season } = useSeason()
  return useCallback(
    (to: string, options?: NavigateOptions) => navigate(withSeason(to, season), options),
    [navigate, season],
  )
}
