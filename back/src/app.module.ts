import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProvasModule } from './provas/provas.module'; // Seu módulo
import { Prova } from './provas/entities/prova.entity'; // Importe a Entidade

@Module({
  imports: [
    // Configuração RÁPIDA do Banco SQLite:
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'manda-prova.db', // O nome do arquivo que será criado
      entities: [Prova], // Lista de entidades (tabelas) que o TypeORM deve gerenciar
      synchronize: true, // <--- O PULO DO GATO: Cria/Atualiza as tabelas na inicialização
    }),
    ProvasModule,
  ],
})
export class AppModule {}