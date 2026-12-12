import { ChevronDown } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSeason } from '@/contexts/useSeason'
import { withSeason } from '@/lib/season'

// /games/:id or /club/:clubId/games/:id
const GAME_PATH = /^(?:\/club\/(\d+))?\/games\/\d+/

export function SeasonSelector() {
  const { seasons, season, setSeason } = useSeason()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  if (!season) return null

  // A game can't belong to another season: leave the game page for its home
  const changeSeason = (next: string) => {
    const gameMatch = GAME_PATH.exec(pathname)
    if (!gameMatch) return setSeason(next)
    navigate(withSeason(gameMatch[1] ? `/club/${gameMatch[1]}` : '/', next))
  }

  if (seasons.length <= 1) {
    return <span className="text-[13px] font-medium text-muted-foreground">Saison {season}</span>
  }

  // Keep an unknown URL season selectable so the select reflects the URL
  const options = seasons.includes(season) ? seasons : [season, ...seasons]

  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label="Saison"
        value={season}
        onChange={(e) => changeSeason(e.target.value)}
        className="appearance-none h-8 bg-transparent pl-1 pr-6 text-[13px] font-semibold text-[#0055A4] dark:text-[#63a9f6] border-0 outline-none cursor-pointer underline-offset-4 hover:underline focus:underline"
      >
        {options.map((s) => (
          <option key={s} value={s}>
            Saison {s}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-1 size-3.5 text-[#0055A4] dark:text-[#63a9f6]"
      />
    </div>
  )
}
