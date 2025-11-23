import { Module } from '@nestjs/common';
import { ProvasService } from './provas.service';
import { ProvasController } from './provas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prova } from './entities/prova.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Prova])], // Registra a Entidade Prova neste módulo
  controllers: [ProvasController],
  providers: [ProvasService],
})
export class ProvasModule {}
