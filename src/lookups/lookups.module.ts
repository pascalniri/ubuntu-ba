import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from 'src/medicines/medicines.service';
import { DiagnosesService } from 'src/diagnoses/diagnoses.service';

@Module({
  controllers: [LookupsController],
  providers: [LookupsService, MedicinesService, DiagnosesService],
})
export class LookupsModule {}
