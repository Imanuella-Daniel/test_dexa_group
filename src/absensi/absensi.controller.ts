import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../autentikasi/jwt-auth.guard';
import { sendToMicroservice } from '../common/rpc/rpc-exception.util';

@UseGuards(JwtAuthGuard)
@Controller('absensi')
export class AbsensiController {
  constructor(
    @Inject('ABSENSI_SERVICE')
    private readonly absensiClient: ClientProxy,
  ) {}

  @Post('clock-in')
  @UseInterceptors(
    FileInterceptor('foto', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const unik = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `wfh-${unik}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
          return cb(
            new BadRequestException(
              'Hanya file gambar JPG, JPEG, atau PNG yang diperbolehkan',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  clockIn(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    return sendToMicroservice(
      this.absensiClient,
      { cmd: 'absensi.clockIn' },
      { user: req.user, namaFoto: file?.filename }, //tidak menerima input tanggal atau jam dari request body user—hanya menerima token JWT (req.user) dan file foto.
    );
  }

  @Patch('clock-out')
  clockOut(@Req() req: any) {
    return sendToMicroservice(
      this.absensiClient,
      { cmd: 'absensi.clockOut' },
      { user: req.user },
    );
  }

  @Get('riwayat-saya')
  riwayatSaya(@Req() req: any) {
    return sendToMicroservice(
      this.absensiClient,
      { cmd: 'absensi.riwayatSaya' },
      { idKaryawan: req.user.id },
    );
  }

  @Get('monitoring')
  semuaAbsensi(
    @Req() req: any,
    @Query('tanggal') tanggal?: string,
    @Query('departemen') departemen?: string,
  ) {
    if (req.user.peran !== 'ADMIN_HRD') {
      throw new ForbiddenException(
        'Hanya Admin HRD yang dapat mengakses monitoring absensi',
      );
    }
    return sendToMicroservice(
      this.absensiClient,
      { cmd: 'absensi.monitoring' },
      { tanggal, departemen },
    );
  }
}
