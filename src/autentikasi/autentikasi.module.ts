import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AutentikasiService } from './autentikasi.service';
import { AutentikasiController } from './autentikasi.controller';
import { KaryawanModule } from '../karyawan/karyawan.module';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    KaryawanModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [AutentikasiController],
  providers: [AutentikasiService, JwtStrategy],
})
export class AutentikasiModule { }