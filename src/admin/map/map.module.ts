import { Module } from '@nestjs/common';
import { MapController } from './map.controller';
import { MapService } from './map.service';
import { LookupsModule } from '../../lookups/lookups.module';

@Module({
  imports: [LookupsModule],
  controllers: [MapController],
  providers: [MapService],
})
export class MapModule {}
