import { Kysely } from 'kysely';
import { Database } from '../database.types.js';

/**
 * Seed 003: Enrollments (Many-to-Many Relationship)
 */
export async function seedEnrollments(
    db: Kysely<Database>,
    studentIds: number[],
    courseIds: number[]
) {
    console.log('[Seeder] Enrolling students into courses (Many-to-Many)...');
    const enrollments = await db
        .insertInto('enrollments')
        .values([
            // John (Student 1) takes NestJS & React (Courses 1 & 2)
            { student_id: studentIds[0], course_id: courseIds[0], status: 'ACTIVE' },
            { student_id: studentIds[0], course_id: courseIds[1], status: 'ACTIVE' },

            // Jane (Student 2) takes React & PostgreSQL (Courses 2 & 3)
            { student_id: studentIds[1], course_id: courseIds[1], status: 'ACTIVE' },
            { student_id: studentIds[1], course_id: courseIds[2], status: 'COMPLETED' },

            // Rahul (Student 3) takes NestJS & Docker (Courses 1 & 4)
            { student_id: studentIds[2], course_id: courseIds[0], status: 'ACTIVE' },
            { student_id: studentIds[2], course_id: courseIds[3], status: 'ACTIVE' },
        ])
        .returningAll()
        .execute();

    console.log(`[Seeder] Inserted ${enrollments.length} enrollments.`);
    return enrollments;
}
