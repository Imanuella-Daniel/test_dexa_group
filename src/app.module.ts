import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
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
        {
          name: 'KARYAWAN_SERVICE',
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            transport: Transport.TCP,
            options: {
              host: config.get<string>('KARYAWAN_SERVICE_HOST', '127.0.0.1'),
              port: Number(config.get<string>('KARYAWAN_SERVICE_PORT', '3002')),
            },
          }),
        },
        {
          name: 'ABSENSI_SERVICE',
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            transport: Transport.TCP,
            options: {
              host: config.get<string>('ABSENSI_SERVICE_HOST', '127.0.0.1'),
              port: Number(config.get<string>('ABSENSI_SERVICE_PORT', '3003')),
            },
          }),
        },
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
