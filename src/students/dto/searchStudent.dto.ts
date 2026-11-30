import { Transform, Type } from 'class-transformer';

import {
    IsString,
    IsOptional,
    IsInt,
    Min,
    IsBoolean,
    MaxLength
} from 'class-validator';
import { IsValidCourse } from '../../common/decorator/course.decorator.js';

export class StudentSearchDto {

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value
    )
    @IsString()
    @MaxLength(50)
    name?: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string'
            ? value.trim().toLowerCase()
            : value
    )
    @IsString()
    @IsValidCourse()
    course?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(18)
    minAge?: number;

    @IsOptional()
    @Transform(({ value }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return value;
    })
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    // @IsOptional()
    // @Type(() => Number)
    // @IsInt()
    // @Min(1)
    // limit: number = 10;

}