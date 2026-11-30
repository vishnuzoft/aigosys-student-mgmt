import {
    PipeTransform,
    Injectable,
    BadRequestException
} from '@nestjs/common';

@Injectable()
export class PositiveIntPipe implements PipeTransform {

    transform(value: any) {

        const parsedValue = Number(value);

        if (
            !Number.isInteger(parsedValue) ||
            parsedValue <= 0
        ) {

            throw new BadRequestException(
                'ID must be a positive integer'
            );

        }

        return parsedValue;

    }

}