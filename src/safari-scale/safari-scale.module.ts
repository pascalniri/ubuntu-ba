import { Module } from '@nestjs/common';
import { SafariScaleService } from './safari-scale.service';
import { SafariScaleController } from './safari-scale.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [SafariScaleService, PrismaService],
  controllers: [SafariScaleController],
  exports: [SafariScaleService],
})
export class SafariScaleModule {}
