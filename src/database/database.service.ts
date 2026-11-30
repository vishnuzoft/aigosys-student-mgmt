import { Injectable, Inject, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Kysely, sql } from 'kysely';
import { DATABASE_CONNECTION } from './database.provider.js';
import { Database } from './database.types.js';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(DatabaseService.name);

    constructor(
        @Inject(DATABASE_CONNECTION)
        private readonly db: Kysely<Database>,
    ) { }

    async onModuleInit() {
        try {
            // Verify connection health on startup by running a lightweight ping
            await sql`SELECT 1`.execute(this.db);
            this.logger.log('PostgreSQL connected successfully via Kysely connection pool!');
        } catch (error) {
            this.logger.error(`PostgreSQL connection failed: ${(error as Error).message}`);
        }
    }

    async onModuleDestroy() {
        // Gracefully close the connection pool when the application shuts down
        await this.db.destroy();
        this.logger.log('PostgreSQL connection pool closed gracefully.');
    }
}
