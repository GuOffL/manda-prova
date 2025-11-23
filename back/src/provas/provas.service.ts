import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProvaDto } from './dto/create-prova.dto';
import { UpdateProvaDto } from './dto/update-prova.dto';
import { Prova } from './entities/prova.entity'

@Injectable()
export class ProvasService {
  public provas: Prova[] = []; // BD temporaria!!!!
  private contadorID = 1

  create(createProvaDto: CreateProvaDto) {

    const novaProva: Prova = {

      id: this.contadorID++,
      ...createProvaDto,
      createdAt: new Date(),

    };
  
    this.provas.push(novaProva);
    return novaProva;

  }

  findAll() {
    return this.provas;
  }

  findOne(id: number) {
    
    const prova = this.provas.find( p => p.id === id);

    if (!prova) throw new NotFoundException(`Prova com ID ${id} não encontrada`);

    return prova;
  }

  update(id: number, updateProvaDto: UpdateProvaDto) {

    const prova = this.findOne(id)
    const index = this.provas.indexOf(prova)

    this.provas[index] = {...prova, ...updateProvaDto};

    return this.provas[index];
    
  }

  remove(id: number) {

    const index = this.provas.findIndex(e => e.id === id);

    if (index === -1) throw new NotFoundException(`Prova com ID ${id} não encontrada`);
    
    const deleted = this.provas.splice(index, 1);
    return deleted[0];
   
  }
}