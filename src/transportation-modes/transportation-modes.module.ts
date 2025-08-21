import { Module } from '@nestjs/common';
import { TransportationModesService } from './transportation-modes.service';
import { TransportationModesController } from './transportation-modes.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
  controllers: [TransportationModesController],
  providers: [TransportationModesService],
  exports: [TransportationModesService],
})
export class TransportationModesModule {}
