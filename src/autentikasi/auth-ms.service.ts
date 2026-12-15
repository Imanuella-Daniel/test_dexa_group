import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Pengguna, PeranPengguna } from './entities/pengguna.entity';

export interface CreatePenggunaPayload {
  id_karyawan: number;
  email: string;
  kata_sandi: string;
  peran?: PeranPengguna;
  status_aktif?: boolean;
}

export interface UpdatePenggunaPayload {
  id_karyawan: number;
  email?: string;
  kata_sandi?: string;
  peran?: PeranPengguna;
  status_aktif?: boolean;
}

@Injectable()
export class AuthMicroserviceService implements OnModuleInit {
  constructor(
    @InjectRepository(Pengguna, 'koneksiAuth')
    private readonly penggunaRepo: Repository<Pengguna>,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    await this.ensureSeedUsers();
  }

  async ensureSeedUsers() {
    const jumlah = await this.penggunaRepo.count();
    if (jumlah > 0) {
      return { seeded: false };
    }

    const kataSandiDefault = await bcrypt.hash('password123', 10);
    await this.penggunaRepo.save([
      {
        id_karyawan: 1,
        email: 'hrd@dexagroup.com',
        kata_sandi: kataSandiDefault,
        peran: PeranPengguna.ADMIN_HRD,
        status_aktif: true,
        terakhir_login: null,
      },
      {
        id_karyawan: 2,
        email: 'budi@dexagroup.com',
        kata_sandi: kataSandiDefault,
        peran: PeranPengguna.KARYAWAN,
        status_aktif: true,
        terakhir_login: null,
      },
    ]);

    return { seeded: true };
  }

  async login(email: string, password: string) {
    const pengguna = await this.penggunaRepo
      .createQueryBuilder('pengguna')
      .addSelect('pengguna.kata_sandi')
      .where('pengguna.email = :email', { email })
      .getOne();

    if (!pengguna || !pengguna.status_aktif) {
      throw new UnauthorizedException(
        'Email tidak terdaftar atau akun nonaktif',
      );
    }

    const kataSandiCocok = await bcrypt.compare(password, pengguna.kata_sandi);
    if (!kataSandiCocok) {
      throw new UnauthorizedException('Password salah');
    }

    pengguna.terakhir_login = new Date();
    await this.penggunaRepo.save(pengguna);

    const payload = {
      sub: pengguna.id_karyawan,
      id_karyawan: pengguna.id_karyawan,
      peran: pengguna.peran,
    };

    return {
      access_token: this.jwtService.sign(payload),
      pengguna: {
        id: pengguna.id,
        id_karyawan: pengguna.id_karyawan,
        email: pengguna.email,
        peran: pengguna.peran,
        status_aktif: pengguna.status_aktif,
        terakhir_login: pengguna.terakhir_login,
      },
    };
  }

  async createUser(payload: CreatePenggunaPayload) {
    const emailAda = await this.penggunaRepo.findOne({
      where: { email: payload.email },
    });
    if (emailAda) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    const karyawanAda = await this.penggunaRepo.findOne({
      where: { id_karyawan: payload.id_karyawan },
    });
    if (karyawanAda) {
      throw new BadRequestException('Akun untuk karyawan ini sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(payload.kata_sandi, 10);
    const penggunaBaru = this.penggunaRepo.create({
      id_karyawan: payload.id_karyawan,
      email: payload.email,
      kata_sandi: hashedPassword,
      peran: payload.peran ?? PeranPengguna.KARYAWAN,
      status_aktif: payload.status_aktif ?? true,
      terakhir_login: null,
    });

    const tersimpan = await this.penggunaRepo.save(penggunaBaru);
    return {
      id: tersimpan.id,
      id_karyawan: tersimpan.id_karyawan,
      email: tersimpan.email,
      peran: tersimpan.peran,
      status_aktif: tersimpan.status_aktif,
    };
  }

  async updateUser(payload: UpdatePenggunaPayload) {
    const pengguna = await this.penggunaRepo.findOne({
      where: { id_karyawan: payload.id_karyawan },
    });
    if (!pengguna) {
      throw new NotFoundException(
        `Akun pengguna untuk karyawan ID ${payload.id_karyawan} tidak ditemukan`,
      );
    }

    if (payload.email && payload.email !== pengguna.email) {
      const emailTerpakai = await this.penggunaRepo.findOne({
        where: { email: payload.email },
      });
      if (emailTerpakai) {
        throw new BadRequestException('Email sudah terdaftar');
      }
      pengguna.email = payload.email;
    }

    if (payload.kata_sandi) {
      pengguna.kata_sandi = await bcrypt.hash(payload.kata_sandi, 10);
    }
    if (payload.peran !== undefined) {
      pengguna.peran = payload.peran;
    }
    if (payload.status_aktif !== undefined) {
      pengguna.status_aktif = payload.status_aktif;
    }

    const tersimpan = await this.penggunaRepo.save(pengguna);
    return {
      id: tersimpan.id,
      id_karyawan: tersimpan.id_karyawan,
      email: tersimpan.email,
      peran: tersimpan.peran,
      status_aktif: tersimpan.status_aktif,
    };
  }

  async removeByKaryawanId(idKaryawan: number) {
    const pengguna = await this.penggunaRepo.findOne({
      where: { id_karyawan: idKaryawan },
    });
    if (!pengguna) {
      return { deleted: false };
    }
    await this.penggunaRepo.remove(pengguna);
    return { deleted: true };
  }

  async findAllAccounts() {
    return this.penggunaRepo.find({
      select: {
        id_karyawan: true,
        email: true,
        peran: true,
        status_aktif: true,
        terakhir_login: true,
      },
    });
  }

  async findByKaryawanId(idKaryawan: number) {
    return this.penggunaRepo.findOne({
      where: { id_karyawan: idKaryawan },
      select: {
        id_karyawan: true,
        email: true,
        peran: true,
        status_aktif: true,
        terakhir_login: true,
      },
    });
  }
}
