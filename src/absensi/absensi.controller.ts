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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AbsensiService } from './absensi.service';
import { CreateAbsensiDto } from './dto/create-absensi.dto';
import { JwtAuthGuard } from '../autentikasi/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('absensi')
export class AbsensiController {
  constructor(private readonly absensiService: AbsensiService) { }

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
            new BadRequestException('Hanya file gambar JPG, JPEG, atau PNG yang diperbolehkan'),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  clockIn(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateAbsensiDto,
  ) {
    return this.absensiService.clockIn(req.user, file?.filename, dto);
  }

  @Patch('clock-out')
  clockOut(@Req() req: any) {
    return this.absensiService.clockOut(req.user);
  }

  @Get('riwayat-saya')
  riwayatSaya(@Req() req: any) {
    return this.absensiService.riwayatSaya(req.user.id);
  }

  @Get('monitoring')
  semuaAbsensi(
    @Req() req: any,
    @Query('tanggal') tanggal?: string,
    @Query('departemen') departemen?: string,
  ) {
    if (req.user.peran !== 'ADMIN_HRD') {
      throw new ForbiddenException('Hanya Admin HRD yang dapat mengakses monitoring absensi');
    }
    return this.absensiService.semuaAbsensi(tanggal, departemen);
  }
}