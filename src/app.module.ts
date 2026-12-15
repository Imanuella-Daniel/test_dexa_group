import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { buildTcpClientProvider } from './config/microservice-client.config';
import { KaryawanModule } from './karyawan/karyawan.module';
import { AbsensiModule } from './absensi/absensi.module';
import { AutentikasiModule } from './autentikasi/autentikasi.module';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 3,
      },
    ]),
    ClientsModule.registerAsync({
      isGlobal: true,
      clients: [
        buildTcpClientProvider(
          'AUTH_SERVICE',
          'AUTH_SERVICE_HOST',
          'AUTH_SERVICE_PORT',
          '3004',
        ),
        buildTcpClientProvider(
          'KARYAWAN_SERVICE',
          'KARYAWAN_SERVICE_HOST',
          'KARYAWAN_SERVICE_PORT',
          '3002',
        ),
        buildTcpClientProvider(
          'ABSENSI_SERVICE',
          'ABSENSI_SERVICE_HOST',
          'ABSENSI_SERVICE_PORT',
          '3003',
        ),
      ],
    }),
    KaryawanModule,
    AbsensiModule,
    AutentikasiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
