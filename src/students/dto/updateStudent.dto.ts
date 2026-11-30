import { PartialType } from '@nestjs/swagger';
import { CreateStudentDto } from './createStudent.dto.js';

export class UpdateStudentDto extends PartialType(CreateStudentDto) { }

