import { Module } from '@nestjs/common';
import { TerminalSymptomsController } from './terminal-symptoms.controller';
import { TerminalSymptomsService } from './terminal-symptoms.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [TerminalSymptomsController],
  providers: [TerminalSymptomsService],
  exports: [TerminalSymptomsService],
})
export class TerminalSymptomsModule {} 