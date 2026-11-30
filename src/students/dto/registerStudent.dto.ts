import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class RegisterStudentDto {
    @ApiProperty({ description: 'Student full name', example: 'Alex Turner' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    @MinLength(3)
    name: string;

    @ApiProperty({ description: 'Student email address', example: 'alex@gmail.com' })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ description: 'Student age', example: 21 })
    @Type(() => Number)
    @IsInt()
    @Min(18)
    age: number;

    @ApiProperty({
        description: 'Array of Course IDs to enroll in during registration',
        example: [1, 2],
        required: false,
    })
    @IsArray()
    @IsInt({ each: true })
    @IsOptional()
    courseIds?: number[];
}
