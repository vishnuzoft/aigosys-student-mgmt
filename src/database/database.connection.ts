import fs from 'node:fs';
import { ConfigService } from '@nestjs/config';
import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import { Database } from './database.types.js';

const { Pool } = pg;

// Automatically load .env for standalone scripts (migrator and seeds)
if (fs.existsSync('.env') && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile('.env');
}

/**
 * Reads database configuration strictly from environment variables
 */
export function getDatabaseConfig(configService = new ConfigService()) {
    return {
        host: configService.getOrThrow<string>('DB_HOST'),
        port: Number(configService.getOrThrow<number>('DB_PORT')),
        user: configService.getOrThrow<string>('DB_USER'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_NAME'),
        max: Number(configService.getOrThrow<number>('DB_POOL_MAX')),
        idleTimeoutMillis: Number(configService.getOrThrow<number>('DB_POOL_IDLE_TIMEOUT')),
        connectionTimeoutMillis: Number(configService.getOrThrow<number>('DB_POOL_CONN_TIMEOUT')),
    };
}

/**
 * Creates a single reusable PostgreSQL connection pool (pg.Pool)
 */
export function createDatabasePool(configService = new ConfigService()): pg.Pool {
    const config = getDatabaseConfig(configService);

    return new Pool({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
        database: config.database,
        max: config.max,
        idleTimeoutMillis: config.idleTimeoutMillis,
        connectionTimeoutMillis: config.connectionTimeoutMillis,
    });
}

/**
 * Creates a type-safe Kysely database instance wrapping the connection pool
 */
export function createKyselyInstance(pool = createDatabasePool()): Kysely<Database> {
    const dialect = new PostgresDialect({ pool });

    return new Kysely<Database>({
        dialect,
    });
}
