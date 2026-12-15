import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AuthMicroserviceModule } from './auth-ms.module';

async function bootstrap() {
  try {
    process.loadEnvFile();
  } catch {}

  const host = process.env.AUTH_SERVICE_HOST ?? '127.0.0.1';
  const port = Number(process.env.AUTH_SERVICE_PORT ?? 3004);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthMicroserviceModule,
    {
      transport: Transport.TCP,
      options: { host, port },
    },
  );

  await app.listen();
  console.log(`Auth Microservice berjalan di TCP ${host}:${port}`);
}

void bootstrap();
