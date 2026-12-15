import { Controller, UseFilters } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { HttpToRpcExceptionFilter } from '../../common/rpc/rpc-exception.util';
import { KaryawanService } from '../../karyawan/karyawan.service';
import { CreateKaryawanDto } from '../../karyawan/dto/create-karyawan.dto';
import { UpdateKaryawanDto } from '../../karyawan/dto/update-karyawan.dto';

@UseFilters(HttpToRpcExceptionFilter)
@Controller()
export class KaryawanMicroserviceController {
  constructor(private readonly karyawanService: KaryawanService) {}

  @MessagePattern({ cmd: 'karyawan.create' })
  create(@Payload() dto: CreateKaryawanDto) {
    return this.karyawanService.create(dto);
  }

  @MessagePattern({ cmd: 'karyawan.findAll' })
  findAll() {
    return this.karyawanService.findAll();
  }

  @MessagePattern({ cmd: 'karyawan.findOne' })
  findOne(@Payload() payload: { id: number }) {
    return this.karyawanService.findOne(payload.id);
  }

  @MessagePattern({ cmd: 'karyawan.findByEmailWithPassword' })
  findByEmailWithPassword(@Payload() payload: { email: string }) {
    return this.karyawanService.findByEmailWithPassword(payload.email);
  }

  @MessagePattern({ cmd: 'karyawan.update' })
  update(@Payload() payload: { id: number; dto: UpdateKaryawanDto }) {
    return this.karyawanService.update(payload.id, payload.dto);
  }

  @MessagePattern({ cmd: 'karyawan.remove' })
  remove(@Payload() payload: { id: number }) {
    return this.karyawanService.remove(payload.id);
  }
}
