import { Module } from '@nestjs/common';
import { KaryawanController } from './karyawan.controller';

@Module({
  controllers: [KaryawanController],
})
export class KaryawanModule {}
