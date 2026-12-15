import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { sendToMicroservice } from '../common/rpc/rpc-exception.util';
import { Karyawan } from '../karyawan/entities/karyawan.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AutentikasiService {
  constructor(
    @Inject('KARYAWAN_SERVICE')
    private readonly karyawanClient: ClientProxy,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const karyawan = await sendToMicroservice<Karyawan | null>(
      this.karyawanClient,
      { cmd: 'karyawan.findByEmailWithPassword' },
      { email: dto.email },
    );

    if (!karyawan || !karyawan.status_aktif) {
      throw new UnauthorizedException(
        'Email tidak terdaftar atau akun nonaktif',
      );
    }

    const passwordCocok = await bcrypt.compare(dto.password, karyawan.password);
    if (!passwordCocok) {
      throw new UnauthorizedException('Password salah');
    }

    const payload = {
      sub: karyawan.id,
      nip: karyawan.nip,
      nama: karyawan.nama,
      email: karyawan.email,
      departemen: karyawan.departemen,
      peran: karyawan.peran,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: karyawan.id,
        nip: karyawan.nip,
        nama: karyawan.nama,
        email: karyawan.email,
        departemen: karyawan.departemen,
        jabatan: karyawan.jabatan,
        peran: karyawan.peran,
      },
    };
  }
}
