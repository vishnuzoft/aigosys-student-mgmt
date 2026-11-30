import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Course extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    fee: number;
}

export const CourseSchema = SchemaFactory.createForClass(Course);