import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import type { TeamPageData, TeamPlayer, TeamGame } from '@/components/team/types'
import { PageHero } from '@/components/common/PageHero'
import { EmptySeason } from '@/components/common/EmptySeason'
import { SeasonLink } from '@/components/common/SeasonLink'
import { useSeason, useSeasonNavigate } from '@/contexts/useSeason'
import { toUrlSeason } from '@/lib/season'
import { StatsTable } from '@/components/common/StatsTable'
import type { Column } from '@/components/common/StatsTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/useAuth'
import { API_BASE_URL } from '@/lib/config'

function dateToNum(date: string): number {
  const [dd, mm, yyyy] = date.split('/')
  return parseInt(yyyy + mm + dd)
}

function timeToSec(t: string): number {
  const [m, s] = t.split(':').map(Number)
  return m * 60 + s
}

function PlayerAdminPanel({
  selected,
  token,
  onDone,
  onCancel,
}: {
  selected: TeamPlayer[]
  token: string
  onDone: () => void
  onCancel: () => void
}) {
  const isMerge = selected.length > 1
  const player = selected[0]
  const [lastName, setLastName] = useState(player.last_name)
  const [firstName, setFirstName] = useState(player.first_name)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLastName(player.last_name)
    setFirstName(player.first_name)
  }, [player.id, player.last_name, player.first_name])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/players/${player.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ last_name: lastName, first_name: firstName }),
      })
      if (!res.ok) throw new Error('Save failed')
      toast.success('Joueur modifié')
      onDone()
    } catch {
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleMerge = async () => {
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/players/merge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          survivor_id: player.id,
          absorbed_ids: selected.slice(1).map((p) => p.id),
          last_name: lastName,
          first_name: firstName,
        }),
      })
      if (!res.ok) throw new Error('Merge failed')
      toast.success('Joueurs fusionnés')
      onDone()
    } catch {
      toast.error('Erreur lors de la fusion')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border p-4 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:bg-muted/40 md:border md:border-border md:rounded-xl md:p-5 md:shadow-none md:my-6">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        {isMerge ? 'Fusionner les joueurs' : 'Modifier le joueur'}
      </p>
      <div className="flex items-start gap-4 flex-wrap">
        <div className="flex items-end gap-3 flex-wrap">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Nom</label>
            <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-40" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Prénom</label>
            <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-40" />
          </div>
          <div className="flex gap-2">
            {isMerge ? (
              <Button
                size="sm"
                onClick={() => void handleMerge()}
                disabled={saving || !lastName.trim() || !firstName.trim()}
              >
                {saving ? 'Fusion…' : 'Fusionner'}
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => void handleSave()}
                disabled={saving || !lastName.trim() || !firstName.trim()}
              >
                {saving ? 'Sauvegarde…' : 'Sauvegarder'}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onCancel}>
              Annuler
            </Button>
          </div>
        </div>
        {isMerge && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Fusionné avec ↑</p>
            {selected.slice(1).map((p) => (
              <p key={p.id} className="text-sm font-medium">
                {p.last_name} <span className="text-muted-foreground font-normal">{p.first_name}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const GAME_COLUMNS: Column<TeamGame>[] = [
  {
    key: 'date',
    label: 'Date',
    align: 'left',
    getValue: (r) => dateToNum(r.date),
    render: (r) => r.date,
  },
  {
    key: 'win',
    label: 'W/L',
    align: 'left',
    sortable: false,
    getValue: () => 0,
    render: (r) => (
      <span className={r.win ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>
        {r.win ? 'W' : 'L'}
      </span>
    ),
  },
  {
    key: 'opponent',
    label: 'Opponent',
    align: 'left',
    sortable: false,
    getValue: () => 0,
    render: (r) => r.opponent,
  },
  {
    key: 'home',
    label: 'H/A',
    align: 'left',
    sortable: false,
    getValue: () => 0,
    render: (r) => (
      <span className="text-muted-foreground">{r.home ? 'Home' : 'Away'}</span>
    ),
  },
  { key: 'points', label: 'PTS', getValue: (r) => r.points, render: (r) => r.points },
  { key: 'points_against', label: 'PTS vs', getValue: (r) => r.points_against, render: (r) => r.points_against },
  { key: 'three_pts_made', label: '3pts', getValue: (r) => r.three_pts_made, render: (r) => r.three_pts_made },
  { key: 'ft_made', label: 'FT', getValue: (r) => r.ft_made, render: (r) => r.ft_made },
  { key: 'fouls', label: 'Fouls', getValue: (r) => r.fouls, render: (r) => r.fouls },
]

function makePlayerCol(clubId: number): Column<TeamPlayer> {
  return {
    key: 'player',
    label: 'Player',
    align: 'left',
    getValue: (r) => r.last_name + ' ' + r.first_name,
    render: (r) => (
      <SeasonLink to={`/club/${clubId}/player/${r.id}`} className="font-medium hover:underline">
        {r.last_name}{' '}
        <span className="text-muted-foreground font-normal">{r.first_name}</span>
      </SeasonLink>
    ),
  }
}

const TOTALS_STAT_COLUMNS: Column<TeamPlayer>[] = [
  { key: 'gp', label: 'GP', getValue: (r) => r.gp, render: (r) => r.gp },
  { key: 'starts', label: 'Starts', getValue: (r) => r.starts, render: (r) => r.starts },
  {
    key: 'time_played',
    label: 'Time',
    getValue: (r) => timeToSec(r.totals.time_played),
    render: (r) => r.totals.time_played,
  },
  { key: 'points', label: 'PTS', getValue: (r) => r.totals.points, render: (r) => r.totals.points },
  { key: 'shots_made', label: 'Shots', getValue: (r) => r.totals.shots_made, render: (r) => r.totals.shots_made },
  { key: 'three_pts_made', label: '3pts', getValue: (r) => r.totals.three_pts_made, render: (r) => r.totals.three_pts_made },
  { key: 'two_pts_in_made', label: '2 in', getValue: (r) => r.totals.two_pts_in_made, render: (r) => r.totals.two_pts_in_made },
  { key: 'two_pts_out_made', label: '2 out', getValue: (r) => r.totals.two_pts_out_made, render: (r) => r.totals.two_pts_out_made },
  { key: 'ft_made', label: 'FT', getValue: (r) => r.totals.ft_made, render: (r) => r.totals.ft_made },
  { key: 'fouls', label: 'Fouls', getValue: (r) => r.totals.fouls, render: (r) => r.totals.fouls },
  { key: 'fouled_out', label: 'FO', getValue: (r) => r.fouled_out, render: (r) => r.fouled_out },
]

const AVERAGES_STAT_COLUMNS: Column<TeamPlayer>[] = [
  {
    key: 'gp',
    label: 'GP',
    getValue: (r) => r.gp,
    render: (r) => r.gp,
  },
  {
    key: 'starts',
    label: 'Starts',
    getValue: (r) => r.starts,
    render: (r) => r.starts,
  },
  {
    key: 'time_played',
    label: 'Time',
    getValue: (r) => timeToSec(r.averages.time_played),
    render: (r) => r.averages.time_played,
  },
  {
    key: 'points',
    label: 'PTS',
    getValue: (r) => r.averages.points,
    render: (r) => r.averages.points,
  },
  {
    key: 'shots_made',
    label: 'Shots',
    getValue: (r) => r.averages.shots_made,
    render: (r) => r.averages.shots_made,
  },
  {
    key: 'three_pts_made',
    label: '3pts',
    getValue: (r) => r.averages.three_pts_made,
    render: (r) => r.averages.three_pts_made,
  },
  {
    key: 'two_pts_in_made',
    label: '2 in',
    getValue: (r) => r.averages.two_pts_in_made,
    render: (r) => r.averages.two_pts_in_made,
  },
  {
    key: 'two_pts_out_made',
    label: '2 out',
    getValue: (r) => r.averages.two_pts_out_made,
    render: (r) => r.averages.two_pts_out_made,
  },
  {
    key: 'ft_made',
    label: 'FT',
    getValue: (r) => r.averages.ft_made,
    render: (r) => r.averages.ft_made,
  },
  {
    key: 'fouls',
    label: 'Fouls',
    getValue: (r) => r.averages.fouls,
    render: (r) => r.averages.fouls,
  },
  {
    key: 'fouled_out',
    label: 'FO',
    getValue: (r) => r.fouled_out,
    render: (r) => r.fouled_out,
  },
]

export default function Team({ onTeamResolved }: { onTeamResolved?: (id: number | null) => void } = {}) {
  const { id } = useParams<{ id: string }>()
  const navigate = useSeasonNavigate()
  const { season } = useSeason()
  const { token } = useAuth()
  const [team, setTeam] = useState<TeamPageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<number[]>([])

  const fetchTeam = () => {
    setLoading(true)
    const query = season ? `?season=${toUrlSeason(season)}` : ''
    fetch(`${API_BASE_URL}/teams/${id}${query}`)
      .then((res) => {
        if (res.status === 404) { setNotFound(true); return null }
        if (!res.ok) throw new Error('Failed to load team')
        return res.json() as Promise<TeamPageData>
      })
      .then((data) => { if (data) setTeam(data) })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (onTeamResolved && id) onTeamResolved(Number(id))
    fetchTeam()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, season])

  const handleSelectionChange = (keys: Set<string | number>) => {
    setSelectedPlayerIds((prev) => {
      const prevSet = new Set(prev)
      const added = [...keys].find((k) => !prevSet.has(k as number)) as number | undefined
      const removed = prev.find((k) => !keys.has(k))
      if (added !== undefined) return [...prev, added]
      if (removed !== undefined) return prev.filter((k) => k !== removed)
      return prev
    })
  }

  const selectedPlayers = selectedPlayerIds
    .map((pid) => team?.players.find((p) => p.id === pid))
    .filter((p): p is TeamPlayer => p !== undefined)

  if (loading)
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        Loading…
      </div>
    )

  if (notFound || !team)
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        Team not found.
      </div>
    )

  const genderLabel = team.gender === 'Male' ? 'Masculin' : 'Féminin'
  const initials = team.name.split(/\s+/).slice(0, 3).map((w) => w[0]?.toUpperCase() ?? '').join('')
  const breadcrumbs = [
    { label: 'Accueil', href: '/' },
    ...(team.league ? [{ label: team.league.code }] : []),
    { label: team.name },
  ]
  const subtitle = (
    <>
      <span>{team.category} {genderLabel}</span>
      <span className="text-white/20">·</span>
      <span>{team.games_played} matchs joués</span>
      {team.championships.map((c) => (
        <span key={c} className="flex items-center gap-2">
          <span className="text-white/20">·</span>
          <span>{c}</span>
        </span>
      ))}
    </>
  )
  const totalsColumns = [makePlayerCol(team.club_id), ...TOTALS_STAT_COLUMNS]
  const averagesColumns = [makePlayerCol(team.club_id), ...AVERAGES_STAT_COLUMNS]

  return (
    <div>
      <PageHero
        title={team.name}
        subtitle={subtitle}
        initials={initials}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-5xl mx-auto px-8 py-8" style={{ minWidth: 660 }}>
      {team.games_played === 0 && team.games.length === 0 ? (
        <EmptySeason />
      ) : (
      <>
      <h2 className="text-xl font-bold tracking-tight mb-4">Averages</h2>
      <StatsTable
        rows={team.players}
        columns={averagesColumns}
        defaultSortKey="points"
        rowKey={(r) => r.id}
        selectable={!!token}
        selectedKeys={new Set(selectedPlayerIds)}
        onSelectionChange={token ? handleSelectionChange : undefined}
      />

      {token && selectedPlayers.length >= 1 && (
        <>
          <PlayerAdminPanel
            selected={selectedPlayers}
            token={token}
            onDone={() => { setSelectedPlayerIds([]); fetchTeam() }}
            onCancel={() => setSelectedPlayerIds([])}
          />
          <div className="h-28 md:hidden" />
        </>
      )}

      <h2 className="text-xl font-bold tracking-tight mb-4 mt-10">Totals</h2>
      <StatsTable
        rows={team.players}
        columns={totalsColumns}
        defaultSortKey="points"
        rowKey={(r) => r.id}
      />

      <h2 className="text-xl font-bold tracking-tight mb-4 mt-10">Games</h2>
      <StatsTable
        rows={team.games}
        columns={GAME_COLUMNS}
        defaultSortKey="date"
        defaultSortDir="desc"
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/club/${team.club_id}/games/${r.id}`)}
      />
      </>
      )}
      </div>
    </div>
  )
}
