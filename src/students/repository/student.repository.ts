import { Injectable, Inject } from '@nestjs/common';
import { Kysely } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import { DATABASE_CONNECTION } from '../../database/database.provider.js';
import { Database } from '../../database/database.types.js';
import { StudentQueryDto } from '../dto/studentQuery.dto.js';

@Injectable()
export class StudentRepository {
    constructor(
        // Approach 1 (Active): Token-based injection using @Inject()
        @Inject(DATABASE_CONNECTION)
        private readonly db: Kysely<Database>,

        // Approach 2 (Alternative): If using DatabaseConnection class extension:
        // private readonly db: DatabaseConnection,
    ) { }

    /**
     * Fetch all students WITH their enrolled courses (Many-to-Many relation via jsonArrayFrom)
     */
    async findAll() {
        return await this.db
            .selectFrom('students')
            .selectAll('students')
            .select((eb) => [
                // PostgreSQL jsonArrayFrom compiles to a native subquery returning JSON array of courses
                jsonArrayFrom(
                    eb.selectFrom('enrollments')
                        .innerJoin('courses', 'courses.id', 'enrollments.course_id')
                        .select([
                            'courses.id',
                            'courses.name',
                            'courses.fee',
                            'enrollments.status',
                            'enrollments.enrolled_at',
                        ])
                        .whereRef('enrollments.student_id', '=', 'students.id')
                ).as('courses'),
            ])
            .execute();
    }

    /*
    // =========================================================================
    // 
    // Upgrade findAll() to accept query params (search, page, limit) and return:
    // { data, meta: { total, page, limit, totalPages } }
    //
    // async findAll(query?: StudentQueryDto) {
    //     const page = query?.page || 1;
    //     const limit = query?.limit || 10;
    //     const offset = (page - 1) * limit;
    //     const search = query?.search;
    //
    //     let baseQuery = this.db.selectFrom('students').selectAll('students');
    //     let countQuery = this.db.selectFrom('students').select((eb) => eb.fn.countAll<number>().as('total'));
    //
    //     if (search) {
    //         const pattern = `%${search}%`;
    //         baseQuery = baseQuery.where((eb) =>
    //             eb.or([
    //                 eb('students.name', 'ilike', pattern),
    //                 eb('students.email', 'ilike', pattern),
    //             ])
    //         );
    //         countQuery = countQuery.where((eb) =>
    //             eb.or([
    //                 eb('students.name', 'ilike', pattern),
    //                 eb('students.email', 'ilike', pattern),
    //             ])
    //         );
    //     }
    //
    //     const [data, countResult] = await Promise.all([
    //         baseQuery.limit(limit).offset(offset).orderBy('students.id', 'asc').execute(),
    //         countQuery.executeTakeFirst(),
    //     ]);
    //
    //     const total = Number(countResult?.total || 0);
    //     return {
    //         data,
    //         meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    //     };
    // }
    // =========================================================================
    */

    /**
     * API 1 (TEACHING DEMO): Multi-Table SQL INNER JOIN
     * Explicitly joins enrollments + students + courses using innerJoin with aliases.
     */
    async getEnrollmentDetails() {
        return await this.db
            .selectFrom('enrollments')
            .innerJoin('students', 'students.id', 'enrollments.student_id')
            .innerJoin('courses', 'courses.id', 'enrollments.course_id')
            .select([
                'enrollments.id as enrollment_id',
                'students.id as student_id',
                'students.name as student_name',
                'students.email as student_email',
                'courses.id as course_id',
                'courses.name as course_name',
                'courses.fee as course_fee',
                'enrollments.status as status',
                'enrollments.enrolled_at as enrolled_at',
            ])
            .orderBy('enrollments.enrolled_at', 'desc')
            .execute();
    }

    /**
     * NEW MULTI-JOIN API: Course Analytics & Revenue Summary
     * Joins courses -> enrollments -> students using LEFT JOIN + GROUP BY + Aggregations (COUNT, SUM)
     * Demonstrates how LEFT JOIN keeps courses even if they have 0 students enrolled!
     */
    async getCoursesSummary() {
        return await this.db
            .selectFrom('courses')
            .leftJoin('enrollments', 'enrollments.course_id', 'courses.id')
            .leftJoin('students', 'students.id', 'enrollments.student_id')
            .select((eb) => [
                'courses.id as course_id',
                'courses.name as course_name',
                'courses.fee as course_fee',
                eb.fn.count<number>('enrollments.id').as('total_students_enrolled'),
                eb.fn.coalesce(
                    eb.fn.sum<number>('courses.fee'),
                    eb.val(0)
                ).as('total_revenue'),
            ])
            .groupBy(['courses.id', 'courses.name', 'courses.fee'])
            .orderBy('total_students_enrolled', 'desc')
            .execute();
    }

    /**
     * Find single student by ID WITH their enrolled courses
     */
    async findById(id: number) {
        return await this.db
            .selectFrom('students')
            .selectAll('students')
            .select((eb) => [
                jsonArrayFrom(
                    eb.selectFrom('enrollments')
                        .innerJoin('courses', 'courses.id', 'enrollments.course_id')
                        .select([
                            'courses.id',
                            'courses.name',
                            'courses.fee',
                            'enrollments.status',
                            'enrollments.enrolled_at',
                        ])
                        .whereRef('enrollments.student_id', '=', 'students.id')
                ).as('courses'),
            ])
            .where('id', '=', id)
            .executeTakeFirst();
    }

    /**
     * Find student by unique email
     */
    async findByEmail(email: string) {
        return await this.db
            .selectFrom('students')
            .selectAll()
            .where('email', '=', email)
            .executeTakeFirst();
    }

    /**
     * Insert a single student record
     */
    async create(data: { name: string; email: string; age: number }) {
        return await this.db
            .insertInto('students')
            .values(data)
            .returningAll()
            .executeTakeFirstOrThrow();
    }

    /**
     * Update an existing student record by ID
     */
    async update(id: number, data: Partial<{ name: string; email: string; age: number }>) {
        return await this.db
            .updateTable('students')
            .set(data)
            .where('id', '=', id)
            .returningAll()
            .executeTakeFirst();
    }

    /**
     * Delete student by ID (Cascade delete in DB automatically removes their enrollments)
     */
    async delete(id: number) {
        return await this.db
            .deleteFrom('students')
            .where('id', '=', id)
            .executeTakeFirst();
    }

    /**
     * Atomically register a student and create enrollments inside a single transaction.
     * All DB operations (queries, inserts, transaction runner) live strictly in the repository!
     */
    async registerWithTransaction(data: {
        name: string;
        email: string;
        age: number;
        courseIds?: number[];
    }) {
        return await this.db.transaction().execute(async (trx) => {
            // 1. Check for duplicate email
            const existing = await trx
                .selectFrom('students')
                .select('id')
                .where('email', '=', data.email)
                .executeTakeFirst();

            if (existing) {
                throw new Error('EMAIL_EXISTS');
            }

            // 2. Insert Student record
            const student = await trx
                .insertInto('students')
                .values({
                    name: data.name,
                    email: data.email,
                    age: data.age,
                })
                .returningAll()
                .executeTakeFirstOrThrow();

            // 3. Validate and insert enrollments (Many-to-Many)
            let enrolledCourses: { id: number; name: string; fee: number }[] = [];

            if (data.courseIds && data.courseIds.length > 0) {
                // Verify all course IDs exist
                const courses = await trx
                    .selectFrom('courses')
                    .selectAll()
                    .where('id', 'in', data.courseIds)
                    .execute();

                if (courses.length !== data.courseIds.length) {
                    throw new Error('INVALID_COURSES');
                }

                enrolledCourses = courses;

                // Bulk insert into enrollments junction table
                const enrollmentValues = data.courseIds.map((courseId) => ({
                    student_id: student.id,
                    course_id: courseId,
                    status: 'ACTIVE' as const,
                }));

                await trx
                    .insertInto('enrollments')
                    .values(enrollmentValues)
                    .execute();
            }
            return {
                student,
                enrolledCourses,
            };
        });
    }
}
