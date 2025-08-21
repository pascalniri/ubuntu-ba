import { validate } from 'class-validator';
import { CreateUserDto, Gender } from './create-user.dto';
import { UserRole } from '@prisma/client';

// src/auth/dto/create-user.dto.test.ts

describe('CreateUserDto', () => {
  const validDto = {
    email: 'user@example.com',
    password: 'Secret123',
    first_name: 'John',
    last_name: 'Doe',
    phone_number: '+250788123456',
    gender: Gender.Male,
    facility_id: 'facility-123',
    role: UserRole.Admin,
  };

  it('should validate a valid DTO', async () => {
    const dto = Object.assign(new CreateUserDto(), validDto);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if email is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      email: 'not-an-email',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'email')).toBeTruthy();
  });

  it('should fail if password is too short', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      password: '123',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'password')).toBeTruthy();
  });

  it('should pass if password is omitted', async () => {
    const { password, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if first_name is missing', async () => {
    const { first_name, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'first_name')).toBeTruthy();
  });

  it('should fail if last_name is missing', async () => {
    const { last_name, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'last_name')).toBeTruthy();
  });

  it('should fail if phone_number is missing', async () => {
    const { phone_number, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'phone_number')).toBeTruthy();
  });

  it('should fail if gender is missing', async () => {
    const { gender, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'gender')).toBeTruthy();
  });

  it('should fail if gender is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      gender: 'InvalidGender',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'gender')).toBeTruthy();
  });

  it('should fail if facility_id is missing', async () => {
    const { facility_id, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'facility_id')).toBeTruthy();
  });

  it('should fail if role is missing', async () => {
    const { role, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'role')).toBeTruthy();
  });

  it('should fail if role is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      role: 'InvalidRole',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'role')).toBeTruthy();
  });

  it('should validate all Gender enum values', async () => {
    for (const gender of Object.values(Gender)) {
      const dto = Object.assign(new CreateUserDto(), { ...validDto, gender });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    }
  });

  it('should validate all UserRole enum values', async () => {
    for (const role of Object.values(UserRole)) {
      const dto = Object.assign(new CreateUserDto(), { ...validDto, role });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    }
  });
});

// src/auth/dto/create-user.dto.test.ts

describe('CreateUserDto', () => {
  const validDto = {
    email: 'test@example.com',
    password: 'secret123',
    first_name: 'John',
    last_name: 'Doe',
    phone_number: '+250788123456',
    gender: Gender.Male,
    facility_id: 'facility-123',
    role: UserRole.Admin,
  };

  it('should validate a valid DTO', async () => {
    const dto = Object.assign(new CreateUserDto(), validDto);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if email is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      email: 'not-an-email',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('should fail if password is too short', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      password: '123',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'password')).toBe(true);
  });

  it('should pass if password is omitted (optional)', async () => {
    const { password, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if first_name is missing', async () => {
    const { first_name, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'first_name')).toBe(true);
  });

  it('should fail if last_name is missing', async () => {
    const { last_name, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'last_name')).toBe(true);
  });

  it('should fail if phone_number is missing', async () => {
    const { phone_number, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'phone_number')).toBe(true);
  });

  it('should fail if gender is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      gender: 'InvalidGender',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'gender')).toBe(true);
  });

  it('should fail if facility_id is missing', async () => {
    const { facility_id, ...rest } = validDto;
    const dto = Object.assign(new CreateUserDto(), rest);
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'facility_id')).toBe(true);
  });

  it('should fail if role is invalid', async () => {
    const dto = Object.assign(new CreateUserDto(), {
      ...validDto,
      role: 'InvalidRole',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'role')).toBe(true);
  });

  it('should validate all Gender enum values', async () => {
    for (const gender of Object.values(Gender)) {
      const dto = Object.assign(new CreateUserDto(), { ...validDto, gender });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    }
  });

  it('should validate all UserRole enum values', async () => {
    for (const role of Object.values(UserRole)) {
      const dto = Object.assign(new CreateUserDto(), { ...validDto, role });
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    }
  });
});
