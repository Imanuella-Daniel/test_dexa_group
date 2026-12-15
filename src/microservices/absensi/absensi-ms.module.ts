import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildDatabaseOptions } from '../../config/database.config';
import { buildTcpClientProvider } from '../../config/microservice-client.config';
import { Absensi } from '../../absensi/entities/absensi.entity';
import { AbsensiService } from '../../absensi/absensi.service';
import { AbsensiMicroserviceController } from './absensi-ms.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      name: 'koneksiAbsensi',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        buildDatabaseOptions(config, 'ABSENSI', [Absensi]),
    }),
    TypeOrmModule.forFeature([Absensi], 'koneksiAbsensi'),
    ClientsModule.registerAsync([
      buildTcpClientProvider(
        'KARYAWAN_SERVICE',
        'KARYAWAN_SERVICE_HOST',
        'KARYAWAN_SERVICE_PORT',
        '3002',
      ),
    ]),
  ],
  controllers: [AbsensiMicroserviceController],
  providers: [AbsensiService],
})
export class AbsensiMicroserviceModule {}
