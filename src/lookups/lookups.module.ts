import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from 'src/medicines/medicines.service';
import { DiagnosesService } from 'src/diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from 'src/traditional-medicines/traditional-medicines.service';

@Module({
  controllers: [LookupsController],
  providers: [
    LookupsService,
    MedicinesService,
    DiagnosesService,
    TraditionalMedicinesService,
  ],
})
export class LookupsModule {}
