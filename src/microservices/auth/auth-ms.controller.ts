import { Controller, UseFilters } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { HttpToRpcExceptionFilter } from '../../common/rpc/rpc-exception.util';
import { AuthMicroserviceService } from '../../autentikasi/auth-ms.service';
import type {
  CreatePenggunaPayload,
  UpdatePenggunaPayload,
} from '../../autentikasi/auth-ms.service';

@UseFilters(HttpToRpcExceptionFilter)
@Controller()
export class AuthMicroserviceController {
  constructor(private readonly authService: AuthMicroserviceService) {}

  @MessagePattern({ cmd: 'auth.login' })
  login(@Payload() payload: { email: string; password: string }) {
    return this.authService.login(payload.email, payload.password);
  }

  @MessagePattern({ cmd: 'auth.createUser' })
  createUser(@Payload() payload: CreatePenggunaPayload) {
    return this.authService.createUser(payload);
  }

  @MessagePattern({ cmd: 'auth.updateUser' })
  updateUser(@Payload() payload: UpdatePenggunaPayload) {
    return this.authService.updateUser(payload);
  }

  @MessagePattern({ cmd: 'auth.findAllAccounts' })
  findAllAccounts() {
    return this.authService.findAllAccounts();
  }

  @MessagePattern({ cmd: 'auth.findByKaryawanId' })
  findByKaryawanId(@Payload() payload: { id_karyawan: number }) {
    return this.authService.findByKaryawanId(payload.id_karyawan);
  }
}
