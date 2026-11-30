import { ConfigService } from '@nestjs/config';
import { Kysely } from 'kysely';
import { Database } from './database.types.js';
import { createDatabasePool, createKyselyInstance } from './database.connection.js';

// Unique injection token name used by NestJS to identify this database provider
export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';

// Custom NestJS factory provider to create and share one single Kysely instance
export const databaseProvider = {
    // The token name components use to inject this database instance
    provide: DATABASE_CONNECTION,

    // Inject ConfigService into the factory function to read .env values
    inject: [ConfigService],

    // Factory function creating the singleton Kysely instance from the shared pool
    useFactory: (configService: ConfigService): Kysely<Database> => {
        // Reuses the centralized connection pool logic
        const pool = createDatabasePool(configService);
        return createKyselyInstance(pool);
    },
};

/*
// ============================================================================
// ALTERNATIVE APPROACH: Class Extension (No Token Needed!)
// ============================================================================
// Instead of using useFactory and the 'DATABASE_CONNECTION' string token,
// you can define an @Injectable() class that extends Kysely<Database>.
//
// Because it is a real JavaScript class, NestJS can inject it automatically
// without needing any @Inject('DATABASE_CONNECTION') token!
//
// @Injectable()
// export class DatabaseConnection extends Kysely<Database> {
//     constructor(configService: ConfigService) {
//         const pool = createDatabasePool(configService);
//         super({ dialect: new PostgresDialect({ pool }) });
//     }
// }
// ============================================================================
*/
