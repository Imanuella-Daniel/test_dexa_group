import { BadRequestException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { KaryawanService } from './karyawan.service';
import { PeranPengguna } from '../autentikasi/entities/pengguna.entity';

describe('KaryawanService', () => {
  it('menyimpan karyawan lalu memanggil auth-service untuk membuat pengguna', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({
        id: 4,
        ...data,
        dibuat_pada: new Date(),
        diubah_pada: new Date(),
      })),
      delete: jest.fn(),
    };
    const authClient = {
      send: jest.fn(() =>
        of({
          id: 4,
          id_karyawan: 4,
          email: 'rina@dexagroup.com',
          peran: PeranPengguna.KARYAWAN,
          status_aktif: true,
        }),
      ),
    };

    const service = new KaryawanService(repo as any, authClient as any);
    const result = await service.create({
      nama: 'Rina',
      email: 'rina@dexagroup.com',
      password: 'password123',
      departemen: 'Finance',
      jabatan: 'Accountant',
      peran: PeranPengguna.KARYAWAN,
    });

    expect(authClient.send).toHaveBeenCalledWith(
      { cmd: 'auth.createUser' },
      expect.objectContaining({
        id_karyawan: 4,
        email: 'rina@dexagroup.com',
        peran: PeranPengguna.KARYAWAN,
      }),
    );
    expect(result.id).toBe(4);
    expect(result.email).toBe('rina@dexagroup.com');
  });

  it('menghapus karyawan (kompensasi) jika auth-service gagal membuat akun', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 5, ...data })),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    const authClient = {
      send: jest.fn(() =>
        throwError(() => new BadRequestException('Email sudah terdaftar')),
      ),
    };

    const service = new KaryawanService(repo as any, authClient as any);

    await expect(
      service.create({
        nama: 'Rina',
        email: 'duplikat@dexagroup.com',
        password: 'password123',
        departemen: 'Finance',
        jabatan: 'Accountant',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(repo.delete).toHaveBeenCalledWith(5);
  });
});
