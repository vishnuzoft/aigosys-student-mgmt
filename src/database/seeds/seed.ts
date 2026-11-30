import { createKyselyInstance } from '../database.connection.js';
import { seedCourses } from './001_courses.seed.js';
import { seedStudents } from './002_students.seed.js';
import { seedEnrollments } from './003_enrollments.seed.js';

async function runAllSeeds() {
    // Reuses the single centralized Kysely pool
    const db = createKyselyInstance();

    console.log('[Seeder] Starting database seeding...');

    try {
        // Execute individual seed modules in dependency order
        const courses = await seedCourses(db);
        const students = await seedStudents(db);

        const courseIds = courses.map((c) => c.id);
        const studentIds = students.map((s) => s.id);

        await seedEnrollments(db, studentIds, courseIds);

        console.log('[Seeder] All seeds executed successfully! 🎉');
    } catch (error) {
        console.error('[Seeder] Seeding failed:', error);
        process.exit(1);
    } finally {
        await db.destroy();
    }
}

runAllSeeds();
