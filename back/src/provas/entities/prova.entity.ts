import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('prova') // Define o nome da tabela no banco
export class Prova {
  @PrimaryGeneratedColumn() // Cria ID autoincrementável
  id: number;

  @Column()
  titulo: string;

  @Column()
  curso: string;

  @Column()
  disciplina: string;

  @Column()
  semestre: string;

  @Column()
  professor: string;

  @Column()
  filePath: string;
  
  // Opcional: Adiciona a data de criação
  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date; 
}