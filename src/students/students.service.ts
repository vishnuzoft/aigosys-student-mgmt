import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { StudentRepository } from './repository/student.repository.js';
import { CreateStudentDto } from './dto/createStudent.dto.js';
import { UpdateStudentDto } from './dto/updateStudent.dto.js';
import { RegisterStudentDto } from './dto/registerStudent.dto.js';
import { StudentQueryDto } from './dto/studentQuery.dto.js';

@Injectable()
export class StudentsService {
    private readonly logger = new Logger(StudentsService.name);

    constructor(
        private readonly studentRepository: StudentRepository,
    ) { }

    /**
     * Get all students
     */
    async getAllStudents() {
        return await this.studentRepository.findAll();
    }

    /*
    // =========================================================================
    // STUDENT TASK / ASSIGNMENT:
    // Upgrade getAllStudents() to accept query params (search, page, limit)
    // and pass them to the repository:
    //
    // async getAllStudents(query?: StudentQueryDto) {
    //     return await this.studentRepository.findAll(query);
    // }
    // =========================================================================
    */

    /**
     * API 1 (TEACHING DEMO): Multi-Table SQL INNER JOIN
     * Returns a flat report combining students, courses, and enrollments
     */
    async getEnrollmentDetails() {
        return await this.studentRepository.getEnrollmentDetails();
    }

    /**
     * NEW MULTI-JOIN API: Course Analytics & Revenue Summary
     * Uses LEFT JOIN + GROUP BY + Aggregates (COUNT, SUM)
     */
    async getCoursesSummary() {
        return await this.studentRepository.getCoursesSummary();
    }

    /**
     * Get student by ID
     */
    async getStudentById(id: string | number) {
        const student = await this.studentRepository.findById(Number(id));

        if (!student) {
            throw new NotFoundException(`Student with ID ${id} not found`);
        }

        return student;
    }

    /**
     * Create a new student (simple single table insert)
     */
    async createStudent(createStudentDto: CreateStudentDto) {
        return await this.studentRepository.create({
            name: createStudentDto.name,
            email: createStudentDto.email,
            age: createStudentDto.age,
        });
    }

    /**
     * Register student AND enroll into multiple courses inside an atomic transaction.
     * All DB operations are delegated strictly to the repository!
     */
    async registerStudentWithTransaction(dto: RegisterStudentDto) {
        try {
            const result = await this.studentRepository.registerWithTransaction({
                name: dto.name,
                email: dto.email,
                age: dto.age,
                courseIds: dto.courseIds,
            });

            return {
                ...result,
                message: 'Student registered and enrolled successfully inside atomic transaction!',
            };
        } catch (error: any) {
            if (error.message === 'EMAIL_EXISTS') {
                throw new ConflictException(`Student with email "${dto.email}" already exists`);
            }
            if (error.message === 'INVALID_COURSES') {
                throw new BadRequestException('One or more course IDs are invalid');
            }
            throw error;
        }
    }

    /**
     * Update student by ID
     */
    async updateStudent(id: string | number, updateStudentDto: UpdateStudentDto) {
        const student = await this.studentRepository.update(Number(id), {
            ...(updateStudentDto.name && { name: updateStudentDto.name }),
            ...(updateStudentDto.email && { email: updateStudentDto.email }),
            ...(updateStudentDto.age && { age: updateStudentDto.age }),
        });

        if (!student) {
            throw new NotFoundException(`Student with ID ${id} not found`);
        }

        return student;
    }

    /**
     * Delete student by ID
     */
    async deleteStudent(id: string | number) {
        const student = await this.studentRepository.delete(Number(id));

        if (!student) {
            throw new NotFoundException(`Student with ID ${id} not found`);
        }

        return { message: `Student with ID ${id} deleted successfully` };
    }
}
