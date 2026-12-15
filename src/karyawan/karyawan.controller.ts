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
import { Karyawan } from './entities/karyawan.entity';

interface AkunPenggunaRingkas {
  id_karyawan: number;
  email: string;
  peran: string;
  terakhir_login: Date | null;
}

function pastikanAdminHrd(user: { peran?: string }) {
  if (user?.peran !== 'ADMIN_HRD') {
    throw new ForbiddenException(
      'Hanya Admin HRD yang dapat mengelola data master karyawan',
    );
  }
}

function gabungkanKaryawanDanAkun(
  karyawan: Karyawan,
  akun?: AkunPenggunaRingkas | null,
) {
  return {
    id: karyawan.id,
    nip: karyawan.nip,
    nama: karyawan.nama,
    departemen: karyawan.departemen,
    jabatan: karyawan.jabatan,
    status_aktif: karyawan.status_aktif,
    dibuat_pada: karyawan.dibuat_pada,
    diubah_pada: karyawan.diubah_pada,
    email: akun?.email ?? null,
    peran: akun?.peran ?? null,
    terakhir_login: akun?.terakhir_login ?? null,
  };
}

@UseGuards(JwtAuthGuard)
@Controller('karyawan')
export class KaryawanController {
  constructor(
    @Inject('KARYAWAN_SERVICE')
    private readonly karyawanClient: ClientProxy,
    @Inject('AUTH_SERVICE')
    private readonly authClient: ClientProxy,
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
  async findAll(@Req() req: any) {
    pastikanAdminHrd(req.user);
    const [daftarKaryawan, daftarAkun] = await Promise.all([
      sendToMicroservice<Karyawan[]>(
        this.karyawanClient,
        { cmd: 'karyawan.findAll' },
        {},
      ),
      sendToMicroservice<AkunPenggunaRingkas[]>(
        this.authClient,
        { cmd: 'auth.findAllAccounts' },
        {},
      ),
    ]);

    const akunByKaryawanId = new Map(
      daftarAkun.map((akun) => [akun.id_karyawan, akun]),
    );

    return daftarKaryawan.map((karyawan) =>
      gabungkanKaryawanDanAkun(karyawan, akunByKaryawanId.get(karyawan.id)),
    );
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    if (req.user?.peran !== 'ADMIN_HRD' && req.user?.id !== id) {
      throw new ForbiddenException(
        'Anda tidak memiliki akses untuk melihat data karyawan ini',
      );
    }

    const [karyawan, akun] = await Promise.all([
      sendToMicroservice<Karyawan>(
        this.karyawanClient,
        { cmd: 'karyawan.findOne' },
        { id },
      ),
      sendToMicroservice<AkunPenggunaRingkas | null>(
        this.authClient,
        { cmd: 'auth.findByKaryawanId' },
        { id_karyawan: id },
      ),
    ]);

    return gabungkanKaryawanDanAkun(karyawan, akun);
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
