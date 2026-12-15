import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthMicroserviceService } from './auth-ms.service';
import { PeranPengguna } from './entities/pengguna.entity';

describe('AuthMicroserviceService', () => {
  const mockJwtService = {
    sign: jest.fn(() => 'signed-jwt-token'),
  };

  function createRepoMock() {
    const queryBuilder = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
    };
    return {
      queryBuilder,
      repo: {
        count: jest.fn().mockResolvedValue(1),
        createQueryBuilder: jest.fn(() => queryBuilder),
        save: jest.fn(async (entity) => entity),
        findOne: jest.fn(),
        create: jest.fn((data) => data),
      },
    };
  }

  it('memverifikasi email & kata sandi lalu menerbitkan JWT berisi id_karyawan dan peran', async () => {
    const { repo, queryBuilder } = createRepoMock();
    const hash = await bcrypt.hash('password123', 4);
    queryBuilder.getOne.mockResolvedValue({
      id: 1,
      id_karyawan: 2,
      email: 'budi@dexagroup.com',
      kata_sandi: hash,
      peran: PeranPengguna.KARYAWAN,
      status_aktif: true,
      terakhir_login: null,
    });

    const service = new AuthMicroserviceService(
      repo as any,
      mockJwtService as any,
    );

    const result = await service.login('budi@dexagroup.com', 'password123');

    expect(mockJwtService.sign).toHaveBeenCalledWith({
      sub: 2,
      id_karyawan: 2,
      peran: PeranPengguna.KARYAWAN,
    });
    expect(repo.save).toHaveBeenCalled();
    expect(result.access_token).toBe('signed-jwt-token');
    expect(result.pengguna.id_karyawan).toBe(2);
    expect(result.pengguna.terakhir_login).toBeInstanceOf(Date);
  });

  it('menolak login jika akun nonaktif', async () => {
    const { repo, queryBuilder } = createRepoMock();
    queryBuilder.getOne.mockResolvedValue({
      id: 1,
      id_karyawan: 2,
      email: 'budi@dexagroup.com',
      kata_sandi: 'hash',
      peran: PeranPengguna.KARYAWAN,
      status_aktif: false,
    });

    const service = new AuthMicroserviceService(
      repo as any,
      mockJwtService as any,
    );

    await expect(
      service.login('budi@dexagroup.com', 'password123'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
