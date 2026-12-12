import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Championship } from './championship.entity';

// URL format "2025-26" ↔ DB format "2025/26"
const URL_SEASON = /^(\d{4})-(\d{2})$/;

@Injectable()
export class SeasonService {
  constructor(
    @InjectRepository(Championship)
    private readonly repo: Repository<Championship>,
  ) {}

  async list(): Promise<string[]> {
    const rows = await this.repo
      .createQueryBuilder('c')
      .select('DISTINCT c.season', 'season')
      .orderBy('season', 'DESC')
      .getRawMany<{ season: string }>();
    return rows.map((r) => r.season);
  }

  async latest(): Promise<string | null> {
    const seasons = await this.list();
    return seasons[0] ?? null;
  }

  async resolve(param?: string): Promise<string | null> {
    if (!param) return this.latest();
    const match = URL_SEASON.exec(param);
    if (!match || (Number(match[1]) + 1) % 100 !== Number(match[2])) {
      throw new BadRequestException(
        `Invalid season "${param}", expected YYYY-YY (e.g. 2025-26)`,
      );
    }
    return `${match[1]}/${match[2]}`;
  }
}
