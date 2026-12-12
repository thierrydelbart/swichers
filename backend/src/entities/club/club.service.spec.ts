import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { ClubService } from './club.service';
import { Club } from './club.entity';
import { Team } from '@entities/team/team.entity';
import { Game } from '@entities/game/game.entity';

const mockRepo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };
const mockTeamRepo = { find: jest.fn() };
const mockGameRepo = { createQueryBuilder: jest.fn() };

function mockQb(result: unknown[]) {
  const qb: Record<string, jest.Mock> = {};
  for (const m of [
    'innerJoin',
    'innerJoinAndSelect',
    'where',
    'andWhere',
    'orderBy',
    'limit',
  ]) {
    qb[m] = jest.fn().mockReturnValue(qb);
  }
  qb.getMany = jest.fn().mockResolvedValue(result);
  mockGameRepo.createQueryBuilder.mockReturnValue(qb);
  return qb;
}

const team = (id: number) => ({
  id,
  category: 'Senior',
  gender: 'Male',
  suffix: null,
});

const game = (
  aId: number,
  bId: number,
  score_a: number | null,
  score_b: number | null,
) => ({ team_a: { id: aId }, team_b: { id: bId }, score_a, score_b });

describe('ClubService', () => {
  let service: ClubService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ClubService,
        { provide: getRepositoryToken(Club), useValue: mockRepo },
        { provide: getRepositoryToken(Team), useValue: mockTeamRepo },
        { provide: getRepositoryToken(Game), useValue: mockGameRepo },
      ],
    }).compile();
    service = module.get(ClubService);
  });

  it('returns existing club', async () => {
    const club = { id: 1, name: 'CLAPIERS' };
    mockRepo.findOne.mockResolvedValue(club);
    expect(await service.findOrCreate('CLAPIERS')).toEqual(club);
    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  it('creates club when not found', async () => {
    const club = { id: 1, name: 'CLAPIERS' };
    mockRepo.findOne.mockResolvedValue(null);
    mockRepo.create.mockReturnValue(club);
    mockRepo.save.mockResolvedValue(club);
    expect(await service.findOrCreate('CLAPIERS')).toEqual(club);
    expect(mockRepo.save).toHaveBeenCalled();
  });

  describe('findById', () => {
    const club = { id: 1, name: 'CLAPIERS' };

    it('keeps only teams with games in season and computes W/L', async () => {
      mockRepo.findOne.mockResolvedValue(club);
      mockTeamRepo.find.mockResolvedValue([team(10), team(11), team(12)]);
      const qb = mockQb([
        game(10, 99, 70, 60),
        game(98, 10, 80, 65),
        game(11, 97, null, null),
      ]);

      const result = await service.findById(1, '2025/26');

      expect(qb.andWhere).toHaveBeenCalledWith('champ.season = :season', {
        season: '2025/26',
      });
      expect(result.teams).toEqual([
        { ...team(10), wins: 1, losses: 1 },
        { ...team(11), wins: 0, losses: 0 },
      ]);
    });

    it('returns no teams when season is null', async () => {
      mockRepo.findOne.mockResolvedValue(club);
      mockTeamRepo.find.mockResolvedValue([team(10)]);

      const result = await service.findById(1, null);

      expect(result).toEqual({ id: 1, name: 'CLAPIERS', teams: [] });
      expect(mockGameRepo.createQueryBuilder).not.toHaveBeenCalled();
    });

    it('throws when club not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findById(1, '2025/26')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findNews', () => {
    it('filters news by season', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 1 });
      const qb = mockQb([]);

      await service.findNews(1, '2024/25');

      expect(qb.andWhere).toHaveBeenCalledWith('champ.season = :season', {
        season: '2024/25',
      });
    });

    it('returns empty list when season is null', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 1 });

      expect(await service.findNews(1, null)).toEqual([]);
      expect(mockGameRepo.createQueryBuilder).not.toHaveBeenCalled();
    });
  });
});
