import { Generated } from 'kysely';

export interface CoursesTable {
    id: Generated<number>;
    name: string;
    fee: number;
    created_at: Generated<Date>;
}

export interface StudentsTable {
    id: Generated<number>;
    name: string;
    email: string;
    age: number;
    created_at: Generated<Date>;
}

// Junction table modeling Many-to-Many relationship between students and courses
export interface EnrollmentsTable {
    id: Generated<number>;
    student_id: number;
    course_id: number;
    status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
    enrolled_at: Generated<Date>;
}

// Root Database interface mapping table names to their table schemas
export interface Database {
    courses: CoursesTable;
    students: StudentsTable;
    enrollments: EnrollmentsTable;
}
