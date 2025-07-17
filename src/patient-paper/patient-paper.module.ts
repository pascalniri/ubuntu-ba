// src/patient-paper/patient-paper.module.ts

import { Module } from '@nestjs/common';
import { PatientPaperService } from './patient-paper.service';
import { PatientPaperController } from './patient-paper.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [PatientPaperController],
  providers: [PatientPaperService, PrismaService],
})
export class PatientPaperModule {}
