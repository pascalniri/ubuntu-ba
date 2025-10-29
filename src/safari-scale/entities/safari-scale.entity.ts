// Plain TypeScript type for safari scale options.
// We do not use TypeORM; persistence is handled by Prisma (model: SafariScaleOption).
export interface SafariScaleOptionEntity {
  id: number;
  animalId: string;
  name: string;
  description: string;
  managementTips: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

