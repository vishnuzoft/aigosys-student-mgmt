import { Kysely, sql } from 'kysely';

/**
 * Migration 003: Creates the 'enrollments' junction table
 * This models the Many-to-Many relationship between students and courses.
 */
export async function up(db: Kysely<any>): Promise<void> {
    await db.schema
        .createTable('enrollments')
        .addColumn('id', 'serial', (col) => col.primaryKey())
        .addColumn('student_id', 'integer', (col) =>
            col.references('students.id').onDelete('cascade').notNull()
        )
        .addColumn('course_id', 'integer', (col) =>
            col.references('courses.id').onDelete('cascade').notNull()
        )
        .addColumn('status', 'varchar(20)', (col) => col.defaultTo('ACTIVE').notNull())
        .addColumn('enrolled_at', 'timestamp', (col) => col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull())
        // Composite unique constraint: a student cannot enroll in the same course twice
        .addUniqueConstraint('unique_student_course', ['student_id', 'course_id'])
        .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
    await db.schema.dropTable('enrollments').ifExists().execute();
}
