import { RoleDto } from '../dto/role.dto';

export const ROLES: RoleDto[] = [
  {
    id: 1,
    name: 'Admin',
    description: 'System administrator with full access to all features',
  },
  {
    id: 2,
    name: 'HospitalDataManager',
    description: 'Manages hospital data and records',
  },
  {
    id: 3,
    name: 'HospitalME',
    description: 'Hospital Medical Executive',
  },
  {
    id: 4,
    name: 'PeerTrainerDoctor',
    description: 'Doctor who trains other doctors',
  },
  {
    id: 5,
    name: 'PeerTrainerNurse',
    description: 'Nurse who trains other nurses',
  },
  {
    id: 6,
    name: 'CHWRepresentative',
    description: 'Community Health Worker Representative',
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
];
