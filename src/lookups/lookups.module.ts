import { Module } from '@nestjs/common';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { MedicinesService } from 'src/medicines/medicines.service';
import { DiagnosesService } from 'src/diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from 'src/traditional-medicines/traditional-medicines.service';
import { SymptomsService } from 'src/symptoms/symptoms.service';
import { TerminalSymptomsService } from 'src/terminal-symptoms/terminal-symptoms.service';
import { DiagnosisStagesService } from 'src/diagnosis-stages/diagnosis-stages.service';
import { PainSeverityService } from 'src/pain-severity/pain-severity.service';
import { FrequenciesService } from 'src/frequencies/frequencies.service';
import { SupportProvidersService } from 'src/support-providers/support-providers.service';
import { PsychosocialSupportTypesService } from 'src/psychosocial-support-types/psychosocial-support-types.service';
import { TransportationModesService } from 'src/transportation-modes/transportation-modes.service';
import { OccupationsService } from 'src/occupations/occupations.service';
import { InterventionsService } from 'src/interventions/interventions.service';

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
    PainSeverityService,
    FrequenciesService,
    SupportProvidersService,
    PsychosocialSupportTypesService,
    TransportationModesService,
    OccupationsService,
    InterventionsService,
  ],
})
export class LookupsModule {}
