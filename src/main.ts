import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { bootstrapGateway, loadEnvIfExists } from './gateway.bootstrap';
import { AuthMicroserviceModule } from './microservices/auth/auth-ms.module';
import { KaryawanMicroserviceModule } from './microservices/karyawan/karyawan-ms.module';
import { AbsensiMicroserviceModule } from './microservices/absensi/absensi-ms.module';

async function bootstrap() {
  loadEnvIfExists();

  if (process.env.GATEWAY_ONLY !== 'true') {
    const authHost = process.env.AUTH_SERVICE_HOST ?? '127.0.0.1';
    const authPort = Number(process.env.AUTH_SERVICE_PORT ?? 3004);
    const authMs = await NestFactory.createMicroservice<MicroserviceOptions>(
      AuthMicroserviceModule,
      {
        transport: Transport.TCP,
        options: { host: authHost, port: authPort },
      },
    );
    await authMs.listen();
    console.log(`Auth Microservice aktif di TCP ${authHost}:${authPort}`);

    const karyawanHost = process.env.KARYAWAN_SERVICE_HOST ?? '127.0.0.1';
    const karyawanPort = Number(process.env.KARYAWAN_SERVICE_PORT ?? 3002);
    const karyawanMs =
      await NestFactory.createMicroservice<MicroserviceOptions>(
        KaryawanMicroserviceModule,
        {
          transport: Transport.TCP,
          options: { host: karyawanHost, port: karyawanPort },
        },
      );
    await karyawanMs.listen();
    console.log(
      `Karyawan Microservice aktif di TCP ${karyawanHost}:${karyawanPort}`,
    );

    const absensiHost = process.env.ABSENSI_SERVICE_HOST ?? '127.0.0.1';
    const absensiPort = Number(process.env.ABSENSI_SERVICE_PORT ?? 3003);
    const absensiMs = await NestFactory.createMicroservice<MicroserviceOptions>(
      AbsensiMicroserviceModule,
      {
        transport: Transport.TCP,
        options: { host: absensiHost, port: absensiPort },
      },
    );
    await absensiMs.listen();
    console.log(
      `Absensi Microservice aktif di TCP ${absensiHost}:${absensiPort}`,
    );
  }

  await bootstrapGateway();
}

void bootstrap();
