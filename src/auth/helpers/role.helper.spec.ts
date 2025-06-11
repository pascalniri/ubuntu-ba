import { PrismaClient } from '@prisma/client';
import { isAdmin } from './role.helper';

type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  gender: string;
  facility_id: string;
  role: 'Admin' | 'Doctor';
  password: string;
  is_active: boolean;
  is_superuser: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

describe('RoleHelper', () => {
  describe('isAdmin', () => {
    it('should return true for admin users', () => {
      const adminUser: User = {
        id: '1',
        email: 'admin@example.com',
        first_name: 'Admin',
        last_name: 'User',
        phone_number: '1234567890',
        gender: 'Male',
        facility_id: '1',
        role: 'Admin',
        password: 'password',
        is_active: true,
        is_superuser: false,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(isAdmin(adminUser)).toBe(true);
    });

    it('should return false for non-admin users', () => {
      const regularUser: User = {
        id: '2',
        email: 'user@example.com',
        first_name: 'Regular',
        last_name: 'User',
        phone_number: '0987654321',
        gender: 'Female',
        facility_id: '1',
        role: 'Doctor',
        password: 'password',
        is_active: true,
        is_superuser: false,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(isAdmin(regularUser)).toBe(false);
    });
  });
}); 