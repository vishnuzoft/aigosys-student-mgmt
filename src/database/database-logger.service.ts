
import {
    Injectable,
    OnModuleInit,
    Logger,
} from '@nestjs/common';

import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

@Injectable()
export class DatabaseLoggerService implements OnModuleInit {

    private readonly logger = new Logger(DatabaseLoggerService.name);

    constructor(
        @InjectConnection()
        private readonly connection: Connection,
    ) { }

    onModuleInit() {

        // Check current database connection status
        if (this.connection.readyState === 1) {
            this.logger.log('MongoDB connected successfully!');
        }

        // Listen for future connection events
        this.connection.on('connected', () => {
            this.logger.log('MongoDB connected successfully!');
        });

        this.connection.on('disconnected', () => {
            this.logger.warn('MongoDB disconnected!');
        });

        this.connection.on('error', (error) => {
            this.logger.error(`MongoDB connection error: ${error.message}`);
        });
    }
}
