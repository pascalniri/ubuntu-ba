import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from 'src/medicines/medicines.service';

@Module({
  controllers: [LookupsController],
  providers: [LookupsService, MedicinesService],
})
export class LookupsModule {}
