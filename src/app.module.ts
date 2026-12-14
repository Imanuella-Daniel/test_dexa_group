import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { KaryawanModule } from './karyawan/karyawan.module';
import { AbsensiModule } from './absensi/absensi.module';
import { AutentikasiModule } from './autentikasi/autentikasi.module';
import { Karyawan } from './karyawan/entities/karyawan.entity';
import { Absensi } from './absensi/entities/absensi.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRootAsync({
      name: 'koneksiKaryawan',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_KARYAWAN'),
        entities: [Karyawan],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forRootAsync({
      name: 'koneksiAbsensi',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_ABSENSI'),
        entities: [Absensi],
        synchronize: true,
      }),
    }),
    KaryawanModule,
    AbsensiModule,
    AutentikasiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }