import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {

    use(
        request: Request,
        response: Response,
        next: NextFunction
    ) {

        // Generate a unique ID for this request.
        const correlationId = randomUUID();

        // Attach the ID to the request.
        (request as any).correlationId = correlationId;

        // Send the ID back in the response header.
        response.setHeader('X-Correlation-ID', correlationId);

        // Continue processing the request.
        next();
    }
}