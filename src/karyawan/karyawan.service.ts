import {
  Injectable,
  ConflictException,
  NotFoundException,
  OnModuleInit,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Karyawan, PeranKaryawan } from './entities/karyawan.entity';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';

@Injectable()
export class KaryawanService implements OnModuleInit {
  constructor(
    @InjectRepository(Karyawan, 'koneksiKaryawan')
    private readonly karyawanRepo: Repository<Karyawan>,
  ) {}

  async onModuleInit() {
    const jumlahData = await this.karyawanRepo.count();
    if (jumlahData === 0) {
      const passwordDefault = await bcrypt.hash('password123', 10);

      await this.karyawanRepo.save([
        {
          nip: 'HRD-001',
          nama: 'Admin HRD Dexa',
          email: 'hrd@dexagroup.com',
          password: passwordDefault,
          departemen: 'Human Resources',
          jabatan: 'HRD Specialist',
          peran: PeranKaryawan.ADMIN_HRD,
          status_aktif: true,
        },
        {
          nip: 'EMP-001',
          nama: 'Budi Santoso',
          email: 'budi@dexagroup.com',
          password: passwordDefault,
          departemen: 'IT Development',
          jabatan: 'Fullstack Developer',
          peran: PeranKaryawan.KARYAWAN,
          status_aktif: true,
        },
      ]);
      console.log('Seeder berhasil: Akun demo HRD & Karyawan telah dibuat.');
    }
  }

  async create(dto: CreateKaryawanDto) {
    const emailAda = await this.karyawanRepo.findOne({
      where: { email: dto.email },
    });
    if (emailAda) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    let nipFinal = dto.nip;
    if (!nipFinal) {
      const karyawanTerakhir = await this.karyawanRepo.findOne({
        where: {},
        order: { id: 'DESC' },
      });
      const nomorUrut = karyawanTerakhir ? karyawanTerakhir.id + 1 : 1;
      nipFinal = `EMP-${String(nomorUrut).padStart(3, '0')}`;
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const karyawanBaru = this.karyawanRepo.create({
      ...dto,
      nip: nipFinal,
      password: hashedPassword,
    });

    const tersimpan = await this.karyawanRepo.save(karyawanBaru);
    const { password, ...hasilTanpaPassword } = tersimpan;
    return hasilTanpaPassword;
  }

  async findAll() {
    return this.karyawanRepo.find({
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const karyawan = await this.karyawanRepo.findOne({ where: { id } });
    if (!karyawan) {
      throw new NotFoundException(`Karyawan dengan ID ${id} tidak ditemukan`);
    }
    return karyawan;
  }

  async findByEmailWithPassword(email: string) {
    return this.karyawanRepo
      .createQueryBuilder('karyawan')
      .addSelect('karyawan.password')
      .where('karyawan.email = :email', { email })
      .getOne();
  }

  async update(id: number, dto: UpdateKaryawanDto) {
    const karyawan = await this.findOne(id);

    if (dto.email && dto.email !== karyawan.email) {
      const emailTerpakai = await this.karyawanRepo.findOne({
        where: { email: dto.email },
      });
      if (emailTerpakai) {
        throw new BadRequestException('Email sudah terdaftar');
      }
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    Object.assign(karyawan, dto);
    const diperbarui = await this.karyawanRepo.save(karyawan);
    const { password, ...hasilTanpaPassword } = diperbarui;
    return hasilTanpaPassword;
  }

  async remove(id: number) {
    const karyawan = await this.findOne(id);
    karyawan.status_aktif = false;
    await this.karyawanRepo.save(karyawan);
    return { message: `Data karyawan ${karyawan.nama} berhasil dinonaktifkan` };
  }
}
