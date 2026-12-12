import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { SeasonService } from '@entities/championship/season.service';
import { TeamService } from './team.service';

@Controller('teams')
export class TeamController {
  constructor(
    private readonly teamService: TeamService,
    private readonly seasonService: SeasonService,
  ) {}

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.teamService.findOne(
      id,
      await this.seasonService.resolve(season),
    );
  }
}
