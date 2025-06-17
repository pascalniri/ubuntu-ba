import { Module } from '@nestjs/common';
import { PainSeverityController } from './pain-severity.controller';
import { PainSeverityService } from './pain-severity.service';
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
  controllers: [PainSeverityController],
  providers: [PainSeverityService],
  exports: [PainSeverityService],
})
export class PainSeverityModule {} 