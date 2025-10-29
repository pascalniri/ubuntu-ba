import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './heath/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { LookupsModule } from './lookups/lookups.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { PatientsModule } from './patients/patients.module';
import { MedicinesModule } from './medicines/medicines.module';
import { DiagnosesModule } from './diagnoses/diagnoses.module';
import { TraditionalMedicinesModule } from './traditional-medicines/traditional-medicines.module';
import { SymptomsModule } from './symptoms/symptoms.module';
import { TerminalSymptomsModule } from './terminal-symptoms/terminal-symptoms.module';
import { DiagnosisStagesModule } from './diagnosis-stages/diagnosis-stages.module';
import { PainSeverityModule } from './pain-severity/pain-severity.module';
import { FrequenciesModule } from './frequencies/frequencies.module';
import { SupportProvidersModule } from './support-providers/support-providers.module';
import { PsychosocialSupportTypesModule } from './psychosocial-support-types/psychosocial-support-types.module';
import { TransportationModesModule } from './transportation-modes/transportation-modes.module';
import { OccupationsModule } from './occupations/occupations.module';
import { InterventionsModule } from './interventions/interventions.module';
import { PatientPaperModule } from './patient-paper/patient-paper.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { MapModule } from './admin/map/map.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { GoalsOfCareModule } from './goals-of-care/goals-of-care.module';
import { TreatmentsModule } from './treatments/treatments.module';
import { TransfersModule } from './transfers/transfers.module';
import { SafariScaleModule } from './safari-scale/safari-scale.module';
import { TwoFactorModule } from './two-factor-auth/two-factor-module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        '.env.local', // Highest priority (for local overrides)
        `.env.${process.env.NODE_ENV}`, // Environment-specific file
        '.env', // Fallback
      ],
    }),
    PrismaModule,
    AuthModule,
    LookupsModule,
    FacilitiesModule,
    PatientsModule,
    MedicinesModule,
    DiagnosesModule,
    TraditionalMedicinesModule,
    SymptomsModule,
    TerminalSymptomsModule,
    DiagnosisStagesModule,
    PainSeverityModule,
    FrequenciesModule,
    SupportProvidersModule,
    PsychosocialSupportTypesModule,
    TransportationModesModule,
    OccupationsModule,
    InterventionsModule,
    PatientPaperModule,
    DashboardModule,
    MapModule,
    GoalsOfCareModule,
    TreatmentsModule,
    TransfersModule,
    AnalyticsModule,
    SafariScaleModule,
    TwoFactorModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
