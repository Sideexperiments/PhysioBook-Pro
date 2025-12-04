export enum UserRole {
  ADMIN = 'admin',
  PHYSIO = 'physio',
  PATIENT = 'patient',
  GUEST = 'guest'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  password?: string; // In a real app, hashed. Mocking here.
}

export enum AppointmentStatus {
  BOOKED = 'booked',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  BLOCKED = 'blocked' // For admin blocks
}

export enum PaymentStatus {
  UNPAID = 'unpaid',
  PAID = 'paid'
}

export interface Appointment {
  id: string;
  staffId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  startDateTime: string; // ISO string
  endDateTime: string;   // ISO string
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  isGuest: boolean;
  createdAt: string;
}

export interface Staff extends User {
  role: UserRole.PHYSIO | UserRole.ADMIN;
  specialty?: string;
  avatar?: string;
}

export interface TimeSlot {
  id: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  startDateTime: Date;
  status: 'available' | 'booked' | 'blocked' | 'past';
  appointment?: Appointment;
}