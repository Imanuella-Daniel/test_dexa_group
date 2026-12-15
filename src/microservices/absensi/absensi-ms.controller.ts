import { Controller, UseFilters } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { HttpToRpcExceptionFilter } from '../../common/rpc/rpc-exception.util';
import { AbsensiService } from '../../absensi/absensi.service';

@UseFilters(HttpToRpcExceptionFilter)
@Controller()
export class AbsensiMicroserviceController {
  constructor(private readonly absensiService: AbsensiService) {}

  @MessagePattern({ cmd: 'absensi.clockIn' })
  clockIn(@Payload() payload: { user: any; namaFoto: string }) {
    return this.absensiService.clockIn(payload.user, payload.namaFoto);
  }

  @MessagePattern({ cmd: 'absensi.clockOut' })
  clockOut(@Payload() payload: { user: any }) {
    return this.absensiService.clockOut(payload.user);
  }

  @MessagePattern({ cmd: 'absensi.riwayatSaya' })
  riwayatSaya(@Payload() payload: { idKaryawan: number }) {
    return this.absensiService.riwayatSaya(payload.idKaryawan);
  }

  @MessagePattern({ cmd: 'absensi.monitoring' })
  semuaAbsensi(
    @Payload() payload: { tanggal?: string; departemen?: string },
  ) {
    return this.absensiService.semuaAbsensi(
      payload.tanggal,
      payload.departemen,
    );
  }
}
