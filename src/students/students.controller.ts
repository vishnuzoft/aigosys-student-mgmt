import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { StudentsService } from './students.service.js';
import { CreateStudentDto } from './dto/createStudent.dto.js';
import { UpdateStudentDto } from './dto/updateStudent.dto.js';
import { RegisterStudentDto } from './dto/registerStudent.dto.js';
import { StudentQueryDto } from './dto/studentQuery.dto.js';

@Controller('students')
export class StudentsController {
    constructor(
        private readonly studentsService: StudentsService,
    ) { }

    @Get()
    getStudents() {
        return this.studentsService.getAllStudents();
    }

    /*
    // =========================================================================
    // STUDENT TASK / ASSIGNMENT:
    // Tell students: "We already have GET /students. Upgrade it to support
    // search, filter, and pagination using query params!"
    //
    // Example call: GET /students?search=john&page=1&limit=5
    //
    // @Get()
    // getStudents(@Query() query: StudentQueryDto) {
    //     return this.studentsService.getAllStudents(query);
    // }
    // =========================================================================
    */

    /**
     * API 1 (TEACHING DEMO): Multi-Table SQL INNER JOIN
     * Endpoint: GET /students/enrollments
     * Demonstrates Kysely's .innerJoin() across enrollments + students + courses
     */
    @Get('enrollments')
    getEnrollmentDetails() {
        return this.studentsService.getEnrollmentDetails();
    }

    /**
     * API 2 (MULTI-JOIN TEACHING DEMO): Course Analytics & Revenue
     * Endpoint: GET /students/courses-summary
     * Demonstrates Kysely's .leftJoin() + .groupBy() + COUNT & SUM aggregates
     */
    @Get('courses-summary')
    getCoursesSummary() {
        return this.studentsService.getCoursesSummary();
    }

    @Get(':id')
    getStudentById(@Param('id', ParseIntPipe) id: number) {
        return this.studentsService.getStudentById(id);
    }

    @Post()
    createStudent(@Body() createStudentDto: CreateStudentDto) {
        return this.studentsService.createStudent(createStudentDto);
    }

    /**
     * Multi-step transaction endpoint:
     * Registers a student and enrolls them into courses atomically.
     */
    @Post('register')
    registerStudent(@Body() registerStudentDto: RegisterStudentDto) {
        return this.studentsService.registerStudentWithTransaction(registerStudentDto);
    }

    @Patch(':id')
    updateStudent(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateStudentDto: UpdateStudentDto,
    ) {
        return this.studentsService.updateStudent(id, updateStudentDto);
    }

    @Delete(':id')
    deleteStudent(@Param('id', ParseIntPipe) id: number) {
        return this.studentsService.deleteStudent(id);
    }
}