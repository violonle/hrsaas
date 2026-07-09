import { Module } from '@nestjs/common';
import { PositionsController, JobLevelsController } from './positions.controller';
import { PositionsService } from './positions.service';

@Module({
  controllers: [PositionsController, JobLevelsController],
  providers: [PositionsService],
  exports: [PositionsService],
})
export class PositionsModule {}
