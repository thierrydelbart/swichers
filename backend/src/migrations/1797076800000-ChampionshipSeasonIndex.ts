import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChampionshipSeasonIndex1797076800000 implements MigrationInterface {
  name = 'ChampionshipSeasonIndex1797076800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "IDX_championship_season" ON "championship" ("season") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_championship_season"`);
  }
}
