import { Test, TestingModule } from '@nestjs/testing';
import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';


describe('StudentsController', () => {

  let controller: StudentsController;

  const mockStudentsService = {

    findAll: vitest.fn().mockReturnValue([
      { id: 1, name: 'John', course: 'nodejs' }
    ]),

    findOne: vitest.fn().mockReturnValue(
      { id: 1, name: 'John', course: 'nodejs' }
    )

  };

  beforeEach(async () => {

    const module: TestingModule =
      await Test.createTestingModule({

        controllers: [StudentsController],

        providers: [
          {

            provide: StudentsService,


            useValue: mockStudentsService
          }
        ]

      }).compile();

    controller = module.get<StudentsController>(
      StudentsController
    );


    vitest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all students', () => {

    const result = controller.findAll();

    expect(result).toEqual([
      { id: 1, name: 'John', course: 'nodejs' }
    ]);


    expect(mockStudentsService.findAll).toHaveBeenCalled();

  });

  it('should return one student', () => {

    const result = controller.findOne(1);

    // expect(result.name).toBe('John');

    expect(mockStudentsService.findOne)
      .toHaveBeenCalledWith(1);

  });

});