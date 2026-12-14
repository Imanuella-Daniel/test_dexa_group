import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KaryawanService } from './karyawan.service';
import { KaryawanController } from './karyawan.controller';
import { Karyawan } from './entities/karyawan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Karyawan], 'koneksiKaryawan')],
  controllers: [KaryawanController],
  providers: [KaryawanService],
  exports: [KaryawanService],
})
export class KaryawanModule { }