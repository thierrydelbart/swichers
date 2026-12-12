import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@services/auth/jwt-auth.guard';
import { SeasonService } from '@entities/championship/season.service';
import { PlayerService } from './player.service';

class RenamePlayerDto {
  last_name!: string;
  first_name!: string;
}

class MergePlayersDto {
  survivor_id!: number;
  absorbed_ids!: number[];
  last_name!: string;
  first_name!: string;
}

@Controller('players')
export class PlayerController {
  constructor(
    private readonly playerService: PlayerService,
    private readonly seasonService: SeasonService,
  ) {}

  @Get(':id')
  async profile(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.playerService.findProfile(
      id,
      await this.seasonService.resolve(season),
    );
  }

  @Get(':id/stats')
  async stats(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.playerService.findStats(
      id,
      await this.seasonService.resolve(season),
    );
  }

  @Get(':id/games')
  async games(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.playerService.findGames(
      id,
      await this.seasonService.resolve(season),
    );
  }

  @Get(':id/news')
  async news(
    @Param('id', ParseIntPipe) id: number,
    @Query('season') season?: string,
  ) {
    return this.playerService.findNews(
      id,
      await this.seasonService.resolve(season),
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  rename(@Param('id', ParseIntPipe) id: number, @Body() body: RenamePlayerDto) {
    return this.playerService.rename(id, body.last_name, body.first_name);
  }

  @Post('merge')
  @UseGuards(JwtAuthGuard)
  merge(@Body() body: MergePlayersDto) {
    return this.playerService.merge(
      body.survivor_id,
      body.absorbed_ids,
      body.last_name,
      body.first_name,
    );
  }
}
