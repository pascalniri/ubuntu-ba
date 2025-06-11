import { User, UserRole } from '@prisma/client';

export const isAdmin = (user: User): boolean => {
  return user.role === UserRole.Admin;
}; 