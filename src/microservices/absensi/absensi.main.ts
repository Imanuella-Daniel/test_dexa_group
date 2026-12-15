import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AbsensiMicroserviceModule } from './absensi-ms.module';

async function bootstrap() {
  try {
    process.loadEnvFile();
  } catch {}

  const host = process.env.ABSENSI_SERVICE_HOST ?? '127.0.0.1';
  const port = Number(process.env.ABSENSI_SERVICE_PORT ?? 3003);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AbsensiMicroserviceModule,
    {
      transport: Transport.TCP,
      options: { host, port },
    },
  );

  await app.listen();
  console.log(`Absensi Microservice berjalan di TCP ${host}:${port}`);
}

void bootstrap();
