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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    LookupsModule,
    FacilitiesModule,
    PatientsModule,
    MedicinesModule,
    DiagnosesModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
