import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { KaryawanMicroserviceModule } from './karyawan-ms.module';

async function bootstrap() {
  try {
    process.loadEnvFile();
  } catch {}

  const host = process.env.KARYAWAN_SERVICE_HOST ?? '127.0.0.1';
  const port = Number(process.env.KARYAWAN_SERVICE_PORT ?? 3002);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    KaryawanMicroserviceModule,
    {
      transport: Transport.TCP,
      options: { host, port },
    },
  );

  await app.listen();
  console.log(`Karyawan Microservice berjalan di TCP ${host}:${port}`);
}

void bootstrap();
