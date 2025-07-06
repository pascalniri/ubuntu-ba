import { Module } from '@nestjs/common';
import { TraditionalMedicinesController } from './traditional-medicines.controller';
import { TraditionalMedicinesService } from './traditional-medicines.service';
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
  controllers: [TraditionalMedicinesController],
  providers: [TraditionalMedicinesService],
  exports: [TraditionalMedicinesService],
})
export class TraditionalMedicinesModule {}
