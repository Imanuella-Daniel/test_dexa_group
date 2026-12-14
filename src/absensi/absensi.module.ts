import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AbsensiService } from './absensi.service';
import { AbsensiController } from './absensi.controller';
import { Absensi } from './entities/absensi.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Absensi], 'koneksiAbsensi')],
  controllers: [AbsensiController],
  providers: [AbsensiService],
})
export class AbsensiModule {}