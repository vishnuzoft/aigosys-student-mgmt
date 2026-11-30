// registerDecorator is used to register our custom validation
// with the class-validator library.
import {
    registerDecorator,
    ValidationOptions
} from 'class-validator';

// This function creates our custom decorator.
// validationOptions is optional. We can use it to provide
// custom validation messages.
export function IsValidCourse(
    validationOptions?: ValidationOptions
) {

    // A property decorator receives the class prototype
    // and the name of the property where it is applied.
    return function (object: object, propertyName: string) {

        // Register our custom validation rule with class-validator.
        registerDecorator({

            // Internal name of our custom validator.
            name: 'isValidCourse',

            // Identifies the class where this decorator is used.
            target: object.constructor,

            // Identifies the property being validated.
            // Example: "course"
            propertyName: propertyName,

            // Pass optional validation settings or custom messages.
            options: validationOptions,

            // This object contains the actual validation logic.
            validator: {

                // This method receives the value sent by the client.
                validate(value: any) {

                    // These are the courses allowed in our application.
                    const courses = [
                        'nodejs',
                        'nestjs',
                        'react',
                        'angular',
                        'java'
                    ];

                    // First, check whether the value is a string.
                    // trim() removes extra spaces from the beginning and end.
                    // toLowerCase() makes the comparison case-insensitive.
                    // includes() checks whether the course exists in our list.
                    //
                    // Both conditions must be true for validation to pass.
                    return (
                        typeof value === 'string' &&
                        courses.includes(value.trim().toLowerCase())
                    );
                },

                // This message is returned when validation fails.
                defaultMessage() {
                    return 'Please provide a valid course';
                }
            }
        });
    };
}