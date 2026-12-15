import {
  Injectable,
  Inject,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { sendToMicroservice } from '../common/rpc/rpc-exception.util';
import { Karyawan } from './entities/karyawan.entity';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';

@Injectable()
export class KaryawanService implements OnModuleInit {
  constructor(
    @InjectRepository(Karyawan, 'koneksiKaryawan')
    private readonly karyawanRepo: Repository<Karyawan>,
    @Inject('AUTH_SERVICE')
    private readonly authClient: ClientProxy,
  ) {}

  async onModuleInit() {
    const jumlahData = await this.karyawanRepo.count();
    if (jumlahData === 0) {
      await this.karyawanRepo.save([
        {
          nip: 'HRD-001',
          nama: 'Admin HRD Dexa',
          departemen: 'Human Resources',
          jabatan: 'HRD Specialist',
          status_aktif: true,
        },
        {
          nip: 'EMP-001',
          nama: 'Budi Santoso',
          departemen: 'IT Development',
          jabatan: 'Fullstack Developer',
          status_aktif: true,
        },
      ]);
      console.log('Seeder berhasil: Data demo karyawan telah dibuat.');
    }
  }

  async create(dto: CreateKaryawanDto) {
    let nipFinal = dto.nip;
    if (!nipFinal) {
      const karyawanTerakhir = await this.karyawanRepo.findOne({
        where: {},
        order: { id: 'DESC' },
      });
      const nomorUrut = karyawanTerakhir ? karyawanTerakhir.id + 1 : 1;
      nipFinal = `EMP-${String(nomorUrut).padStart(3, '0')}`;
    }

    const karyawanBaru = this.karyawanRepo.create({
      nip: nipFinal,
      nama: dto.nama,
      departemen: dto.departemen,
      jabatan: dto.jabatan,
      status_aktif: dto.status_aktif ?? true,
    });

    const tersimpan = await this.karyawanRepo.save(karyawanBaru);

    try {
      const akun = await sendToMicroservice<{
        email: string;
        peran: string;
      }>(
        this.authClient,
        { cmd: 'auth.createUser' },
        {
          id_karyawan: tersimpan.id,
          email: dto.email,
          kata_sandi: dto.password,
          peran: dto.peran,
          status_aktif: tersimpan.status_aktif,
        },
      );

      return {
        id: tersimpan.id,
        nip: tersimpan.nip,
        nama: tersimpan.nama,
        departemen: tersimpan.departemen,
        jabatan: tersimpan.jabatan,
        status_aktif: tersimpan.status_aktif,
        dibuat_pada: tersimpan.dibuat_pada,
        diubah_pada: tersimpan.diubah_pada,
        email: akun.email,
        peran: akun.peran,
      };
    } catch (error) {
      await this.karyawanRepo.delete(tersimpan.id);
      throw error;
    }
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

  async update(id: number, dto: UpdateKaryawanDto) {
    const karyawan = await this.findOne(id);

    if (dto.nip !== undefined) karyawan.nip = dto.nip;
    if (dto.nama !== undefined) karyawan.nama = dto.nama;
    if (dto.departemen !== undefined) karyawan.departemen = dto.departemen;
    if (dto.jabatan !== undefined) karyawan.jabatan = dto.jabatan;
    if (dto.status_aktif !== undefined)
      karyawan.status_aktif = dto.status_aktif;

    const diperbarui = await this.karyawanRepo.save(karyawan);

    const adaPerubahanAkun =
      dto.email !== undefined ||
      dto.password !== undefined ||
      dto.peran !== undefined ||
      dto.status_aktif !== undefined;

    if (adaPerubahanAkun) {
      await sendToMicroservice(
        this.authClient,
        { cmd: 'auth.updateUser' },
        {
          id_karyawan: id,
          email: dto.email,
          kata_sandi: dto.password,
          peran: dto.peran,
          status_aktif: dto.status_aktif,
        },
      );
    }

    return diperbarui;
  }

  async remove(id: number) {
    const karyawan = await this.findOne(id);
    karyawan.status_aktif = false;
    await this.karyawanRepo.save(karyawan);

    await sendToMicroservice(
      this.authClient,
      { cmd: 'auth.updateUser' },
      {
        id_karyawan: id,
        status_aktif: false,
      },
    );

    return { message: `Data karyawan ${karyawan.nama} berhasil dinonaktifkan` };
  }
}
