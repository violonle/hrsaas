import { Module } from '@nestjs/common';
import { RecruitmentController, CandidatesController } from './recruitment.controller';
import { RecruitmentService } from './recruitment.service';
import { OffersController, InterviewsController } from './offers.controller';
import { OffersService } from './offers.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [
    RecruitmentController,
    CandidatesController,
    OffersController,
    InterviewsController,
  ],
  providers: [RecruitmentService, OffersService],
  exports: [RecruitmentService, OffersService],
})
export class RecruitmentModule {}
