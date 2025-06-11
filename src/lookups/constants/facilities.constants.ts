import { FacilityDto } from '../dto/facility.dto';

export const FACILITIES: FacilityDto[] = [
  {
    id: '1',
    name: 'Kigali Central Hospital',
    code: 'KCH001',
    type: 'Hospital',
    province: 'Kigali',
  },
  {
    id: '2',
    name: 'Butare Teaching Hospital',
    code: 'BTH001',
    type: 'Hospital',
    province: 'Southern',
  },
  {
    id: '3',
    name: 'Gisenyi District Hospital',
    code: 'GDH001',
    type: 'Hospital',
    province: 'Western',
  },
  {
    id: '4',
    name: 'Kibungo Health Center',
    code: 'KHC001',
    type: 'Health Center',
    province: 'Eastern',
  },
  {
    id: '5',
    name: 'Ruhengeri Referral Hospital',
    code: 'RRH001',
    type: 'Hospital',
    province: 'Northern',
  },
];
