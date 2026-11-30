import { Test, TestingModule } from '@nestjs/testing';
import { StudentsService } from './students.service.js';
import { NotFoundException } from '@nestjs/common';

describe('StudentsService', () => {
  let service: StudentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StudentsService],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });
  // Test Case 1
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  //Test case 2

  it('should be return all students', () => {
    const result = service.findAll();
    expect(result).toHaveLength(2);
  })

  //Test case 3

  it('should be return a student by id', () => {
    const result = service.findOne(1);
    expect(result.name).toBe('abc');
  })

  //Test case 4
  it('should throw NotFoundException for invalid ID', () => {
    expect(() => service.findOne(999)).toThrow(
      NotFoundException
    );
  });
});
