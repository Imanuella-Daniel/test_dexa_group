import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Absensi, StatusAbsensi } from './entities/absensi.entity';

function formatTanggalLokal(tanggal: Date): string {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
  const hari = String(tanggal.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${hari}`;
}

@Injectable()
export class AbsensiService {
  constructor(
    @InjectRepository(Absensi, 'koneksiAbsensi')
    private readonly absensiRepo: Repository<Absensi>,
  ) {}

  async clockIn(user: any, namaFoto: string) {
    if (!namaFoto) {
      throw new BadRequestException('Foto bukti WFH wajib diunggah');
    }

    const sekarang = new Date();
    const tanggalHariIni = formatTanggalLokal(sekarang);

    const sudahAbsen = await this.absensiRepo.findOne({
      where: {
        id_karyawan: user.id,
        tanggal_absen: tanggalHariIni,
      },
    });

    if (sudahAbsen) {
      throw new BadRequestException(
        'Anda sudah melakukan absen masuk hari ini',
      );
    }

    const jam = sekarang.getHours();
    const menit = sekarang.getMinutes();
    const status =
      jam > 9 || (jam === 9 && menit > 0)
        ? StatusAbsensi.TERLAMBAT
        : StatusAbsensi.TEPAT_WAKTU;

    const absenBaru = this.absensiRepo.create({
      id_karyawan: user.id,
      nip_karyawan: user.nip,
      nama_karyawan: user.nama,
      departemen: user.departemen,
      tanggal_absen: tanggalHariIni,
      jam_masuk: sekarang,
      nama_foto: namaFoto,
      status,
    });

    return this.absensiRepo.save(absenBaru);
  }

  async clockOut(user: any) {
    const sekarang = new Date();
    const tanggalHariIni = formatTanggalLokal(sekarang);

    const absenHariIni = await this.absensiRepo.findOne({
      where: {
        id_karyawan: user.id,
        tanggal_absen: tanggalHariIni,
      },
    });

    if (!absenHariIni) {
      throw new NotFoundException('Anda belum melakukan absen masuk hari ini');
    }

    if (absenHariIni.jam_pulang) {
      throw new BadRequestException(
        'Anda sudah melakukan absen pulang hari ini',
      );
    }

    absenHariIni.jam_pulang = sekarang;
    return this.absensiRepo.save(absenHariIni);
  }

  async riwayatSaya(idKaryawan: number) {
    return this.absensiRepo.find({
      where: { id_karyawan: idKaryawan },
      order: { tanggal_absen: 'DESC', jam_masuk: 'DESC' },
    });
  }

  async semuaAbsensi(tanggal?: string, departemen?: string) {
    const query = this.absensiRepo.createQueryBuilder('absensi');

    if (tanggal) {
      query.andWhere('absensi.tanggal_absen = :tanggal', { tanggal });
    }
    if (departemen) {
      query.andWhere('absensi.departemen = :departemen', { departemen });
    }

    return query
      .orderBy('absensi.tanggal_absen', 'DESC')
      .addOrderBy('absensi.jam_masuk', 'DESC')
      .getMany();
  }
}
