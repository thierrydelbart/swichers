import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Club } from './club.entity';
import { Team } from '@entities/team/team.entity';
import { Game } from '@entities/game/game.entity';

@Injectable()
export class ClubService {
  constructor(
    @InjectRepository(Club)
    private readonly repo: Repository<Club>,
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(Game)
    private readonly gameRepo: Repository<Game>,
  ) {}

  async findOrCreate(name: string): Promise<Club> {
    const existing = await this.repo.findOne({ where: { name } });
    if (existing) return existing;
    return this.repo.save(this.repo.create({ name }));
  }

  async findNews(
    clubId: number,
    season: string | null,
    teamId?: number,
    category?: string,
  ) {
    const club = await this.repo.findOne({ where: { id: clubId } });
    if (!club) throw new NotFoundException(`Club #${clubId} not found`);
    if (!season) return [];

    const qb = this.gameRepo
      .createQueryBuilder('game')
      .innerJoinAndSelect('game.team_a', 'ta')
      .innerJoinAndSelect('game.team_b', 'tb')
      .innerJoinAndSelect('ta.club', 'ca')
      .innerJoinAndSelect('tb.club', 'cb')
      .innerJoinAndSelect('game.group', 'grp')
      .innerJoinAndSelect('grp.championship', 'champ')
      .where('game.blog_title IS NOT NULL')
      .andWhere('champ.season = :season', { season });

    if (teamId !== undefined) {
      qb.andWhere('(ta.id = :teamId OR tb.id = :teamId)', { teamId });
    } else {
      qb.andWhere('(ca.id = :clubId OR cb.id = :clubId)', { clubId });
    }

    if (category !== undefined) {
      qb.andWhere('champ.category = :category', { category });
    }

    const games = await qb.orderBy('game.day', 'DESC').limit(20).getMany();

    return games.map((g) => {
      const dayStr = g.day as unknown as string;
      const [y, m, d] = dayStr.split('-');
      return {
        id: g.id,
        date: `${d}/${m}/${y}`,
        championship: {
          group: g.group.name,
          name: g.group.championship.name,
          code: g.group.championship.short_code,
          category: g.group.championship.category,
          gender: g.group.championship.gender,
        },
        team_a: {
          id: g.team_a.id,
          name: g.team_a.name,
          suffix: g.team_a.suffix,
        },
        team_b: {
          id: g.team_b.id,
          name: g.team_b.name,
          suffix: g.team_b.suffix,
        },
        score_a: g.score_a,
        score_b: g.score_b,
        blog_title: g.blog_title,
        blog_content: g.blog_content,
      };
    });
  }

  async findById(id: number, season: string | null) {
    const club = await this.repo.findOne({ where: { id } });
    if (!club) throw new NotFoundException(`Club #${id} not found`);

    const clubTeams = await this.teamRepo.find({
      where: { club: { id } },
      order: { category: 'DESC', name: 'ASC', suffix: 'ASC' },
    });

    if (clubTeams.length === 0 || !season) {
      return { id: club.id, name: club.name, teams: [] };
    }

    const games = await this.gameRepo
      .createQueryBuilder('game')
      .innerJoinAndSelect('game.team_a', 'ta')
      .innerJoinAndSelect('game.team_b', 'tb')
      .innerJoin('game.group', 'grp')
      .innerJoin('grp.championship', 'champ')
      .where('(ta.id IN (:...ids) OR tb.id IN (:...ids))', {
        ids: clubTeams.map((t) => t.id),
      })
      .andWhere('champ.season = :season', { season })
      .getMany();

    // Only teams that played in the season
    const playedIds = new Set(games.flatMap((g) => [g.team_a.id, g.team_b.id]));
    const teams = clubTeams.filter((t) => playedIds.has(t.id));
    const teamIds = teams.map((t) => t.id);

    const wl = new Map<number, { wins: number; losses: number }>(
      teamIds.map((tid) => [tid, { wins: 0, losses: 0 }]),
    );

    for (const game of games) {
      if (game.score_a === null || game.score_b === null) continue;
      const aId = game.team_a.id;
      const bId = game.team_b.id;
      const aWon = game.score_a > game.score_b;
      if (wl.has(aId)) {
        if (aWon) wl.get(aId)!.wins++;
        else wl.get(aId)!.losses++;
      }
      if (wl.has(bId)) {
        if (aWon) wl.get(bId)!.losses++;
        else wl.get(bId)!.wins++;
      }
    }

    return {
      id: club.id,
      name: club.name,
      teams: teams.map((t) => ({
        id: t.id,
        category: t.category,
        gender: t.gender,
        suffix: t.suffix,
        wins: wl.get(t.id)!.wins,
        losses: wl.get(t.id)!.losses,
      })),
    };
  }
}
