import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsProviderAsyncOptions, Transport } from '@nestjs/microservices';

export function buildTcpClientProvider(
  name: string,
  hostEnvKey: string,
  portEnvKey: string,
  defaultPort: string,
): ClientsProviderAsyncOptions {
  return {
    name,
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      transport: Transport.TCP,
      options: {
        host: config.get<string>(hostEnvKey, '127.0.0.1'),
        port: Number(config.get<string>(portEnvKey, defaultPort)),
      },
    }),
  };
}
