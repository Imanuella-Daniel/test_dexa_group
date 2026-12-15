import { Module } from '@nestjs/common';
import { AbsensiController } from './absensi.controller';

@Module({
  controllers: [AbsensiController],
})
export class AbsensiModule {}
