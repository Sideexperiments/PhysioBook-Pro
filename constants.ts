import { UserRole, Staff } from './types';

export const CLINIC_OPEN_TIME = '09:00';
export const CLINIC_CLOSE_TIME = '17:00';
export const SLOT_DURATION_MINUTES = 45;
export const BREAK_DURATION_MINUTES = 10;
export const BOOKING_WINDOW_DAYS = 7;

export const MOCK_STAFF: Staff[] = [
  {
    id: 'staff-1',
    name: 'Dr. Alice Carter',
    email: 'alice@physio.com',
    role: UserRole.PHYSIO,
    specialty: 'Sports Rehabilitation',
    avatar: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 'staff-2',
    name: 'Dr. Bob Smith',
    email: 'bob@physio.com',
    role: UserRole.PHYSIO,
    specialty: 'Spinal Injury',
    avatar: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 'staff-3',
    name: 'Dr. Charlie Davis',
    email: 'charlie@physio.com',
    role: UserRole.PHYSIO,
    specialty: 'Pediatric Physio',
    avatar: 'https://picsum.photos/200/200?random=3'
  }
];

export const MOCK_ADMIN: Staff = {
  id: 'admin-1',
  name: 'Admin Sarah',
  email: 'admin@physio.com',
  role: UserRole.ADMIN,
  avatar: 'https://picsum.photos/200/200?random=4'
};