import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { SqliteDriver } from '@mikro-orm/sqlite';
import { ProvasModule } from './provas/provas.module'; // Seu módulo

@Module({
  imports: [
    MikroOrmModule.forRoot({
      driver: SqliteDriver, // Usa o driver SQLite
      dbName: 'manda_prova.sqlite', // Nome do arquivo do banco de dados
      entities: ['./dist/**/*.entity.js'], // Onde suas entidades compiladas estarão
      entitiesTs: ['./src/**/*.entity.ts'], // Onde suas entidades TS estão
      debug: true, // Opcional: Mostra as queries no console
      allowGlobalContext: true, // Necessário para evitar o RequestContext (mais simples para iniciar)
    }),
    ProvasModule,
  ],
})
export class AppModule {}