import { RoleDto } from '../dto/role.dto';

export const ROLES: RoleDto[] = [
  {
    id: 1,
    name: 'Admin',
    description: 'System administrator with full access to all features',
  },
  {
    id: 2,
    name: 'DataManager',
    description: 'Manages hospital data and records',
  },
  {
    id: 3,
    name: 'MEOfficer',
    description: 'Hospital Medical Executive',
  },
  {
    id: 4,
    name: 'CHOSupervisor',
    description: 'CHO Supervisor',
  },
  {
    id: 5,
    name: 'FocalPointStaff',
    description: 'Palliative Care Focal Point',
  },
  {
    id: 6,
    name: 'CHO',
    description: 'Community Health Worker Officer',
  },
  {
    id: 7,
    name: 'Doctor',
    description: 'Medical doctor',
  },
  {
    id: 8,
    name: 'Nurse',
    description: 'Registered nurse',
  },
  {
    id: 9,
    name: 'DataAnalyst',
    description: 'Analyzes health data and generates reports',
  },
];
