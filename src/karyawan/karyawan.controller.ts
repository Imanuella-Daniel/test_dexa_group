import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Inject,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtAuthGuard } from '../autentikasi/jwt-auth.guard';
import { sendToMicroservice } from '../common/rpc/rpc-exception.util';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';

function pastikanAdminHrd(user: { peran?: string }) {
  if (user?.peran !== 'ADMIN_HRD') {
    throw new ForbiddenException(
      'Hanya Admin HRD yang dapat mengelola data master karyawan',
    );
  }
}

@UseGuards(JwtAuthGuard)
@Controller('karyawan')
export class KaryawanController {
  constructor(
    @Inject('KARYAWAN_SERVICE')
    private readonly karyawanClient: ClientProxy,
  ) {}

  @Post()
  create(@Req() req: any, @Body() createKaryawanDto: CreateKaryawanDto) {
    pastikanAdminHrd(req.user);
    return sendToMicroservice(
      this.karyawanClient,
      { cmd: 'karyawan.create' },
      createKaryawanDto,
    );
  }

  @Get()
  findAll(@Req() req: any) {
    pastikanAdminHrd(req.user);
    return sendToMicroservice(
      this.karyawanClient,
      { cmd: 'karyawan.findAll' },
      {},
    );
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    if (req.user?.peran !== 'ADMIN_HRD' && req.user?.id !== id) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk melihat data karyawan ini',
      );
    }
    return sendToMicroservice(
      this.karyawanClient,
      { cmd: 'karyawan.findOne' },
      { id },
    );
  }

  @Patch(':id')
  update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateKaryawanDto: UpdateKaryawanDto,
  ) {
    pastikanAdminHrd(req.user);
    return sendToMicroservice(
      this.karyawanClient,
      { cmd: 'karyawan.update' },
      { id, dto: updateKaryawanDto },
    );
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    pastikanAdminHrd(req.user);
    return sendToMicroservice(
      this.karyawanClient,
      { cmd: 'karyawan.remove' },
      { id },
    );
  }
}
