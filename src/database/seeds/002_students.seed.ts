import { Kysely } from 'kysely';
import { Database } from '../database.types.js';

/**
 * Seed 002: Students
 */
export async function seedStudents(db: Kysely<Database>) {
    console.log('[Seeder] Inserting students...');
    const students = await db
        .insertInto('students')
        .values([
            { name: 'John Doe', email: 'john@gmail.com', age: 22 },
            { name: 'Jane Smith', email: 'jane@gmail.com', age: 24 },
            { name: 'Rahul Kumar', email: 'rahul@gmail.com', age: 21 },
        ])
        .returningAll()
        .execute();

    console.log(`[Seeder] Inserted ${students.length} students.`);
    return students;
}
