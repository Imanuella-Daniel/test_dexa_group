import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { KaryawanService } from '../karyawan/karyawan.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AutentikasiService {
  constructor(
    private readonly karyawanService: KaryawanService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const karyawan = await this.karyawanService.findByEmailWithPassword(
      dto.email,
    );

    if (!karyawan || !karyawan.status_aktif) {
      throw new UnauthorizedException('Email tidak terdaftar atau akun nonaktif');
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