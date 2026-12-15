import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

export function loadEnvIfExists() {
  try {
    process.loadEnvFile();
  } catch {}
}

export async function bootstrapGateway() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
  console.log(`API Gateway berjalan di http://localhost:${port}`);
}
