import { Global, Module } from '@nestjs/common';
import { databaseProvider, DATABASE_CONNECTION } from './database.provider.js';
import { DatabaseService } from './database.service.js';

@Global()
@Module({
    providers: [databaseProvider, DatabaseService],
    exports: [DATABASE_CONNECTION, DatabaseService],
})
export class DatabaseModule { }
