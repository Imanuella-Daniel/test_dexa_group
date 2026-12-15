import { bootstrapGateway, loadEnvIfExists } from './gateway.bootstrap';

async function startGatewayOnly() {
  loadEnvIfExists();
  await bootstrapGateway();
}

void startGatewayOnly();
