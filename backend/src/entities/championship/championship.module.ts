import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Championship } from './championship.entity';
import { ChampionshipService } from './championship.service';
import { SeasonService } from './season.service';
import { SeasonController } from './season.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Championship])],
  controllers: [SeasonController],
  providers: [ChampionshipService, SeasonService],
  exports: [ChampionshipService, SeasonService],
})
export class ChampionshipModule {}
