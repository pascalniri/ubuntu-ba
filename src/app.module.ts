import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PingController } from './ping/ping.controller';
// import { PingModule } from './ping/ping.module';

@Module({
  imports: [],
  controllers: [AppController, PingController],
  providers: [AppService],
})
export class AppModule {}
