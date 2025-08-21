import { Module } from '@nestjs/common';
import { GoalsOfCareService } from './goals-of-care.service';
import { GoalsOfCareController } from './goals-of-care.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GoalsOfCareController],
  providers: [GoalsOfCareService],
  exports: [GoalsOfCareService],
})
export class GoalsOfCareModule {}
