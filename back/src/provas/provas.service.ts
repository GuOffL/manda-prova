import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProvaDto } from './dto/create-prova.dto';
import { UpdateProvaDto } from './dto/update-prova.dto';
import { Prova } from './entities/prova.entity'
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ProvasService {
  constructor(
    @InjectRepository(Prova)
    private provaRepository: Repository<Prova>, // Injeção do Repositório
  ) {}

  // 1. Criar
  async create(data: CreateProvaDto): Promise<Prova> {
    const novaProva = this.provaRepository.create(data);
    return this.provaRepository.save(novaProva);
  }

  // 2. Listar
  findAll(): Promise<Prova[]> {
    return this.provaRepository.find();
  }

  // 3. BUSCAR UM PELO ID (O método que faltava!)
  findOne(id: number): Promise<Prova | null> {
    // TypeORM usa findOneBy para buscar por colunas
    return this.provaRepository.findOneBy({ id }); 
  }

  // 3. Atualizar
  async update(id: number, updateData: UpdateProvaDto): Promise<Prova> {
    const prova = await this.provaRepository.findOneBy({ id });
    if (!prova) throw new NotFoundException(`ID ${id} não encontrada`);
    
    // Mescla os dados e salva
    const provaAtualizada = this.provaRepository.merge(prova, updateData);
    return this.provaRepository.save(provaAtualizada);
  }

  // 4. Deletar
  async remove(id: number): Promise<void> {
    await this.provaRepository.delete(id);
  }
}