import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ProvasService } from './provas.service';
import { UpdateProvaDto } from './dto/update-prova.dto';
import { FileInterceptor } from '@nestjs/platform-express'; // Importe o interceptor
import { diskStorage } from 'multer'; // Para configurar onde salvar
import { CreateProvaDto } from './dto/create-prova.dto';

@Controller('provas')
export class ProvasController {
  constructor(private readonly provasService: ProvasService) {}

  @Post()
  // 1. Usa o interceptor para lidar com um único arquivo ('provaFile' é o nome do campo do formulário)
  @UseInterceptors(
    FileInterceptor('provaFile', {
      // 2. Configura onde salvar e como nomear
      storage: diskStorage({
        destination: './uploads', // A pasta onde as provas serão salvas
        filename: (req, file, cb) => {
          // Cria um nome de arquivo único (ex: 123456789-calculo-i.pdf)
          const name = file.originalname.split('.')[0];
          const fileExtName = file.originalname.split('.').pop();
          const randomName = Array(4)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${name}-${randomName}.${fileExtName}`);
        },
      }),
    }),
  )
  // 3. Recebe o arquivo e o corpo da requisição
  async create(
    @Body() createExamDto: CreateProvaDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      // Trata o caso em que o arquivo não foi enviado
      return { error: 'O arquivo da prova é obrigatório.' };
    }
    
    // O service agora recebe o DTO E o caminho do arquivo
    const filePath = file.path; // O caminho completo onde o arquivo foi salvo
    return this.provasService.create({ ...createExamDto, filePath });
  }

  @Get()
  findAll() {
    return this.provasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.provasService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProvaDto: UpdateProvaDto) {
    return this.provasService.update(+id, updateProvaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.provasService.remove(+id);
  }
}