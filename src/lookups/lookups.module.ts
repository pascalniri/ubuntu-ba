import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from 'src/medicines/medicines.service';
import { DiagnosesService } from 'src/diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from 'src/traditional-medicines/traditional-medicines.service';
import { SymptomsService } from 'src/symptoms/symptoms.service';
import { TerminalSymptomsService } from 'src/terminal-symptoms/terminal-symptoms.service';
import { DiagnosisStagesService } from 'src/diagnosis-stages/diagnosis-stages.service';

@Module({
  controllers: [LookupsController],
  providers: [
    LookupsService,
    MedicinesService,
    DiagnosesService,
    TraditionalMedicinesService,
    SymptomsService,
    TerminalSymptomsService,
    DiagnosisStagesService,
  ],
})
export class LookupsModule {}
