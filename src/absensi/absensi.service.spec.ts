import { ForbiddenException } from '@nestjs/common';
import { of } from 'rxjs';
import { AbsensiService } from './absensi.service';

describe('AbsensiService', () => {
  it('mengambil nip, nama, dan departemen dari employee-service saat clockIn', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn((data) => data),
      save: jest.fn(async (data) => ({ id: 1, ...data })),
    };
    const karyawanClient = {
      send: jest.fn(() =>
        of({
          id: 2,
          nip: 'EMP-001',
          nama: 'Budi Santoso',
          departemen: 'IT Development',
          jabatan: 'Fullstack Developer',
          status_aktif: true,
        }),
      ),
    };

    const service = new AbsensiService(repo as any, karyawanClient as any);
    const result = await service.clockIn({ id: 2 }, 'wfh-123.jpg');

    expect(karyawanClient.send).toHaveBeenCalledWith(
      { cmd: 'karyawan.findOne' },
      { id: 2 },
    );
    expect(result.id_karyawan).toBe(2);
    expect(result.nip_karyawan).toBe('EMP-001');
    expect(result.nama_karyawan).toBe('Budi Santoso');
    expect(result.departemen).toBe('IT Development');
  });

  it('menolak clockIn jika status karyawan nonaktif', async () => {
    const repo = {
      findOne: jest.fn(),
    };
    const karyawanClient = {
      send: jest.fn(() =>
        of({
          id: 2,
          nip: 'EMP-001',
          nama: 'Budi Santoso',
          departemen: 'IT Development',
          status_aktif: false,
        }),
      ),
    };

    const service = new AbsensiService(repo as any, karyawanClient as any);

    await expect(service.clockIn({ id: 2 }, 'wfh-123.jpg')).rejects.toThrow(
      ForbiddenException,
    );
  });
});
