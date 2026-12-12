import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { SeasonService } from '@entities/championship/season.service';
import { ClubService } from './club.service';

@Controller('clubs')
export class ClubController {
  constructor(
    private readonly clubService: ClubService,
    private readonly seasonService: SeasonService,
  ) {}

  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.clubService.findById(
      id,
      await this.seasonService.resolve(season),
    );
  }

  @Get(':id/news')
  async findNews(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
    @Query('teamId') teamId?: string,
    @Query('category') category?: string,
  ) {
    return this.clubService.findNews(
      id,
      await this.seasonService.resolve(season),
      teamId ? parseInt(teamId, 10) : undefined,
      category ?? undefined,
    );
  }
}
