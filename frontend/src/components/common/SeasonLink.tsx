import { Link, type LinkProps } from 'react-router-dom'
import { useSeason } from '@/contexts/useSeason'
import { withSeason } from '@/lib/season'

type SeasonLinkProps = Omit<LinkProps, 'to'> & { to: string }

export function SeasonLink({ to, ...props }: SeasonLinkProps) {
  const { season } = useSeason()
  return <Link to={withSeason(to, season)} {...props} />
}
