import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { sendToMicroservice } from '../common/rpc/rpc-exception.util';
import { Karyawan } from '../karyawan/entities/karyawan.entity';
import { LoginDto } from './dto/login.dto';

interface AuthLoginResult {
  access_token: string;
  pengguna: {
    id: number;
    id_karyawan: number;
    email: string;
    peran: string;
    status_aktif: boolean;
    terakhir_login: Date | null;
  };
}

@Injectable()
export class AutentikasiService {
  constructor(
    @Inject('AUTH_SERVICE')
    private readonly authClient: ClientProxy,
    @Inject('KARYAWAN_SERVICE')
    private readonly karyawanClient: ClientProxy,
  ) {}

  async login(dto: LoginDto) {
    const authResult = await sendToMicroservice<AuthLoginResult>(
      this.authClient,
      { cmd: 'auth.login' },
      { email: dto.email, password: dto.password },
    );

    const karyawan = await sendToMicroservice<Karyawan>(
      this.karyawanClient,
      { cmd: 'karyawan.findOne' },
      { id: authResult.pengguna.id_karyawan },
    );

    return {
      access_token: authResult.access_token,
      user: {
        id: karyawan.id,
        id_karyawan: karyawan.id,
        nip: karyawan.nip,
        nama: karyawan.nama,
        email: authResult.pengguna.email,
        departemen: karyawan.departemen,
        jabatan: karyawan.jabatan,
        peran: authResult.pengguna.peran,
      },
    };
  }
}
