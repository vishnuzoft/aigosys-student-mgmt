import { Module } from '@nestjs/common';
import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';
import { StudentRepository } from './repository/student.repository.js';

@Module({
    imports: [],
    controllers: [StudentsController],
    providers: [StudentsService, StudentRepository],
    exports: [StudentsService, StudentRepository],
})
export class StudentsModule { }
