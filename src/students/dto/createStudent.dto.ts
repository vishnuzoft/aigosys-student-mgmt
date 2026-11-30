import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsMongoId, IsNotEmpty, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateStudentDto {
    @ApiProperty({ description: 'Student full name', example: 'John Doe' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    @MinLength(3)
    name: string;

    @ApiProperty({ description: 'Student email address', example: 'john@gmail.com' })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ description: 'Student age', example: 20 })
    @Type(() => Number)
    @IsInt()
    @Min(18)
    age: number;

    @ApiProperty({
        description: 'Course MongoDB ObjectId reference',
        example: '65f1a2b3c4d5e6f7a8b9c0d1'
    })
    @IsMongoId()
    @IsNotEmpty()
    course: string; // Client sends course ID as a string; Mongoose casts it to ObjectId
}