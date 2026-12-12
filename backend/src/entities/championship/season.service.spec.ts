import { BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { SeasonService } from './season.service';
import { Championship } from './championship.entity';

const qb = {
  select: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  getRawMany: jest.fn(),
};
const mockRepo = { createQueryBuilder: jest.fn(() => qb) };

describe('SeasonService', () => {
  let service: SeasonService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        SeasonService,
        { provide: getRepositoryToken(Championship), useValue: mockRepo },
      ],
    }).compile();
    service = module.get(SeasonService);
  });

  it('lists distinct seasons newest first', async () => {
    qb.getRawMany.mockResolvedValue([
      { season: '2025/26' },
      { season: '2024/25' },
    ]);
    expect(await service.list()).toEqual(['2025/26', '2024/25']);
    expect(qb.select).toHaveBeenCalledWith('DISTINCT c.season', 'season');
    expect(qb.orderBy).toHaveBeenCalledWith('season', 'DESC');
  });

  it('latest returns first season', async () => {
    qb.getRawMany.mockResolvedValue([
      { season: '2025/26' },
      { season: '2024/25' },
    ]);
    expect(await service.latest()).toBe('2025/26');
  });

  it('latest returns null when no data', async () => {
    qb.getRawMany.mockResolvedValue([]);
    expect(await service.latest()).toBeNull();
  });

  it('resolve converts URL format to DB format', async () => {
    expect(await service.resolve('2024-25')).toBe('2024/25');
    expect(mockRepo.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('resolve defaults to latest when absent', async () => {
    qb.getRawMany.mockResolvedValue([{ season: '2025/26' }]);
    expect(await service.resolve()).toBe('2025/26');
    expect(await service.resolve('')).toBe('2025/26');
  });

  it('resolve handles century rollover', async () => {
    expect(await service.resolve('2099-00')).toBe('2099/00');
  });

  it.each(['2025/26', '2025-27', '25-26', 'abc', '2025-2026'])(
    'resolve rejects invalid format "%s"',
    async (param) => {
      await expect(service.resolve(param)).rejects.toThrow(BadRequestException);
    },
  );
});
