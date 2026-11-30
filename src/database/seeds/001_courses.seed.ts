import { Kysely } from 'kysely';
import { Database } from '../database.types.js';

/**
 * Seed 001: Courses
 */
export async function seedCourses(db: Kysely<Database>) {
    console.log('[Seeder] Inserting courses...');
    const courses = await db
        .insertInto('courses')
        .values([
            { name: 'NestJS Advanced Architecture', fee: 299 },
            { name: 'React & Next.js Full-Stack', fee: 249 },
            { name: 'PostgreSQL & Database Design', fee: 199 },
            { name: 'Docker & Cloud Deployment', fee: 219 },
        ])
        .returningAll()
        .execute();

    console.log(`[Seeder] Inserted ${courses.length} courses.`);
    return courses;
}
