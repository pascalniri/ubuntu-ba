import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from '../medicines/medicines.service';
import { DiagnosesService } from '../diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from '../traditional-medicines/traditional-medicines.service';
import { SymptomsService } from '../symptoms/symptoms.service';
import { TerminalSymptomsService } from '../terminal-symptoms/terminal-symptoms.service';
import { DiagnosisStagesService } from '../diagnosis-stages/diagnosis-stages.service';
import { PainSeverityService } from '../pain-severity/pain-severity.service';
import { FrequenciesService } from '../frequencies/frequencies.service';
import { SupportProvidersService } from '../support-providers/support-providers.service';
import { PsychosocialSupportTypesService } from '../psychosocial-support-types/psychosocial-support-types.service';
import { TransportationModesService } from '../transportation-modes/transportation-modes.service';
import { OccupationsService } from '../occupations/occupations.service';
import { InterventionsService } from '../interventions/interventions.service';
import { MedicinesModule } from '../medicines/medicines.module';

@Module({
  imports: [MedicinesModule],
  controllers: [LookupsController],
  providers: [
    LookupsService,
    MedicinesService,
    DiagnosesService,
    TraditionalMedicinesService,
    SymptomsService,
    TerminalSymptomsService,
    DiagnosisStagesService,
    PainSeverityService,
    FrequenciesService,
    SupportProvidersService,
    PsychosocialSupportTypesService,
    TransportationModesService,
    OccupationsService,
    InterventionsService,
  ],
  exports: [LookupsService],
})
export class LookupsModule {}
