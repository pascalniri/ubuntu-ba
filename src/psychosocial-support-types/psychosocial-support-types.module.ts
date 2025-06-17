import { Module } from '@nestjs/common';
import { PsychosocialSupportTypesService } from './psychosocial-support-types.service';
import { PsychosocialSupportTypesController } from './psychosocial-support-types.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
  controllers: [PsychosocialSupportTypesController],
  providers: [PsychosocialSupportTypesService],
})
export class PsychosocialSupportTypesModule {} 