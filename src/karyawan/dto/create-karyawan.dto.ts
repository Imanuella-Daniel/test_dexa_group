import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
    IsBoolean,
} from 'class-validator';
import { PeranKaryawan } from '../entities/karyawan.entity';

export class CreateKaryawanDto {
    @IsNotEmpty({ message: 'NIP wajib diisi' })
    @IsString()
    nip: string;

    @IsNotEmpty({ message: 'Nama lengkap wajib diisi' })
    @IsString()
    nama: string;

    @IsNotEmpty({ message: 'Email wajib diisi' })
    @IsEmail({}, { message: 'Format email tidak valid' })
    email: string;

    @IsNotEmpty({ message: 'Password wajib diisi' })
    @MinLength(6, { message: 'Password minimal 6 karakter' })
    password: string;

    @IsNotEmpty({ message: 'Departemen wajib diisi' })
    @IsString()
    departemen: string;

    @IsNotEmpty({ message: 'Jabatan wajib diisi' })
    @IsString()
    jabatan: string;

    @IsOptional()
    @IsEnum(PeranKaryawan)
    peran?: PeranKaryawan;

    @IsOptional()
    @IsBoolean()
    status_aktif?: boolean;
}