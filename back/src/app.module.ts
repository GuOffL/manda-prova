import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProvasModule } from './provas/provas.module';

@Module({
  imports: [ProvasModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
