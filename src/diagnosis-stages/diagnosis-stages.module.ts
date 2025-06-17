import { Module } from '@nestjs/common';
import { DiagnosisStagesController } from './diagnosis-stages.controller';
import { DiagnosisStagesService } from './diagnosis-stages.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('SECRET_KEY'),
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [DiagnosisStagesController],
  providers: [DiagnosisStagesService],
  exports: [DiagnosisStagesService],
})
export class DiagnosisStagesModule {} 