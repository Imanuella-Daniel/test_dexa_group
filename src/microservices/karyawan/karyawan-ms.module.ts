import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildDatabaseOptions } from '../../config/database.config';
import { buildTcpClientProvider } from '../../config/microservice-client.config';
import { Karyawan } from '../../karyawan/entities/karyawan.entity';
import { KaryawanService } from '../../karyawan/karyawan.service';
import { KaryawanMicroserviceController } from './karyawan-ms.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      name: 'koneksiKaryawan',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        buildDatabaseOptions(config, 'KARYAWAN', [Karyawan]),
    }),
    TypeOrmModule.forFeature([Karyawan], 'koneksiKaryawan'),
    ClientsModule.registerAsync([
      buildTcpClientProvider(
        'AUTH_SERVICE',
        'AUTH_SERVICE_HOST',
        'AUTH_SERVICE_PORT',
        '3004',
      ),
    ]),
  ],
  controllers: [KaryawanMicroserviceController],
  providers: [KaryawanService],
})
export class KaryawanMicroserviceModule {}
