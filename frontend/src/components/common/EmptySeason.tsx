import { useSeason } from '@/contexts/useSeason'

export function EmptySeason() {
  const { season } = useSeason()
  return (
    <div className="border border-border rounded-xl px-6 py-10 text-center text-sm text-muted-foreground">
      Aucune donnée pour la saison {season}
    </div>
  )
}
