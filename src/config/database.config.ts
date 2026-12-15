import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export type SupportedDbType =
  'mysql' | 'mariadb' | 'postgres' | 'mssql' | 'oracle';

const SUPPORTED_DB_TYPES: readonly SupportedDbType[] = [
  'mysql',
  'mariadb',
  'postgres',
  'mssql',
  'oracle',
];

const DEFAULT_DB_PORTS: Record<SupportedDbType, number> = {
  mysql: 3306,
  mariadb: 3306,
  postgres: 5432,
  mssql: 1433,
  oracle: 1521,
};

const DEFAULT_DB_NAMES: Record<string, string> = {
  AUTH: 'db_auth',
  KARYAWAN: 'db_employee',
  ABSENSI: 'db_attendance',
};

export function buildDatabaseOptions(
  config: ConfigService,
  serviceKey: 'AUTH' | 'KARYAWAN' | 'ABSENSI',
  entities: Function[],
): TypeOrmModuleOptions {
  const rawType = (
    config.get<string>(`DB_${serviceKey}_TYPE`) ??
    config.get<string>('DB_TYPE') ??
    'mysql'
  ).toLowerCase() as SupportedDbType;

  if (!SUPPORTED_DB_TYPES.includes(rawType)) {
    throw new Error(
      `Unsupported DB_TYPE "${rawType}". Supported types: ${SUPPORTED_DB_TYPES.join(', ')}`,
    );
  }

  const host =
    config.get<string>(`DB_${serviceKey}_HOST`) ??
    config.get<string>('DB_HOST') ??
    '127.0.0.1';

  const portRaw =
    config.get<string>(`DB_${serviceKey}_PORT`) ??
    config.get<string>('DB_PORT');
  const port = portRaw ? Number(portRaw) : DEFAULT_DB_PORTS[rawType];

  const username =
    config.get<string>(`DB_${serviceKey}_USERNAME`) ??
    config.get<string>('DB_USERNAME') ??
    'root';

  const password =
    config.get<string>(`DB_${serviceKey}_PASSWORD`) ??
    config.get<string>('DB_PASSWORD') ??
    '';

  const database =
    config.get<string>(`DB_${serviceKey}`) ??
    config.get<string>('DB_NAME') ??
    DEFAULT_DB_NAMES[serviceKey];

  const synchronize =
    (config.get<string>('DB_SYNCHRONIZE') ?? 'true').toLowerCase() === 'true';

  const url =
    config.get<string>(`DB_${serviceKey}_URL`) ?? config.get<string>('DB_URL');

  const base = {
    entities,
    synchronize,
  };

  if (rawType === 'oracle') {
    const connectString =
      config.get<string>(`DB_${serviceKey}_CONNECT_STRING`) ??
      config.get<string>('DB_CONNECT_STRING');
    return {
      ...base,
      type: 'oracle',
      ...(connectString
        ? { connectString }
        : { host, port, serviceName: database }),
      username,
      password,
    };
  }

  if (rawType === 'mssql') {
    const useSsl =
      (config.get<string>('DB_SSL') ?? 'false').toLowerCase() === 'true';
    return {
      ...base,
      type: 'mssql',
      host,
      port,
      username,
      password,
      database,
      options: {
        encrypt: useSsl,
        trustServerCertificate: !useSsl,
      },
    };
  }

  if (rawType === 'postgres') {
    const useSsl =
      (config.get<string>('DB_SSL') ?? 'false').toLowerCase() === 'true';
    return {
      ...base,
      type: 'postgres',
      ...(url ? { url } : { host, port, username, password, database }),
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    };
  }

  return {
    ...base,
    type: rawType,
    ...(url ? { url } : { host, port, username, password, database }),
  };
}
