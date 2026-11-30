import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Course } from './course.schema.js';

export type StudentDocument = Student & Document;

@Schema({ timestamps: true })
export class Student extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    age: number;

    // ref: 'Course' or ref: Course.name links this ObjectId to the Course model
    @Prop({ type: MongooseSchema.Types.ObjectId, ref: Course.name, required: true })
    course: MongooseSchema.Types.ObjectId | Course;
}

export const StudentSchema = SchemaFactory.createForClass(Student);