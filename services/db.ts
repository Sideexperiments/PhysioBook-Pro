import { Appointment, User, UserRole, AppointmentStatus, PaymentStatus, Staff } from '../types';
import { MOCK_STAFF, MOCK_ADMIN, SLOT_DURATION_MINUTES, BREAK_DURATION_MINUTES } from '../constants';
import { addDays, setHours, setMinutes, addMinutes } from 'date-fns';

const USERS_KEY = 'physio_users';
const APPOINTMENTS_KEY = 'physio_appointments';

export const initDb = () => {
  // Ensure users exist
  if (!localStorage.getItem(USERS_KEY)) {
    const users = [...MOCK_STAFF, MOCK_ADMIN];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // Seed appointments if empty
  if (!localStorage.getItem(APPOINTMENTS_KEY)) {
    const appointments: Appointment[] = [];
    const today = new Date();
    const tomorrow = addDays(today, 1);
    
    // Helper to generate consistent slot times that match the UI generator
    // Logic: Start at 09:00, add (45 + 10) mins per slot
    const getSlotTime = (date: Date, slotIndex: number) => {
      let time = setMinutes(setHours(date, 9), 0); // 09:00 start
      for (let i = 0; i < slotIndex; i++) {
        time = addMinutes(time, SLOT_DURATION_MINUTES + BREAK_DURATION_MINUTES);
      }
      return time;
    };

    // 1. Completed & Paid Appointment (Today, Slot 0 - 09:00)
    // Helps visualize past history
    const time1 = getSlotTime(today, 0);
    appointments.push({
      id: 'seed-1',
      staffId: MOCK_STAFF[0].id,
      patientName: 'John Doe',
      patientPhone: '555-0123',
      patientEmail: 'john@example.com',
      startDateTime: time1.toISOString(),
      endDateTime: addMinutes(time1, SLOT_DURATION_MINUTES).toISOString(),
      status: AppointmentStatus.COMPLETED,
      paymentStatus: PaymentStatus.PAID,
      isGuest: true,
      createdAt: new Date().toISOString()
    });

    // 2. Blocked Slot for Lunch (Today, Slot 4 - approx 12:40)
    // Helps visualize unavailable slots for admins/users
    const time2 = getSlotTime(today, 4); 
    appointments.push({
      id: 'seed-2',
      staffId: MOCK_STAFF[0].id,
      patientName: 'LUNCH BLOCK',
      patientPhone: '',
      patientEmail: '',
      startDateTime: time2.toISOString(),
      endDateTime: addMinutes(time2, SLOT_DURATION_MINUTES).toISOString(),
      status: AppointmentStatus.BLOCKED,
      paymentStatus: PaymentStatus.UNPAID,
      isGuest: false,
      createdAt: new Date().toISOString()
    });

    // 3. Booked & Unpaid (Today, Slot 2 - approx 10:50) for Staff 2
    // Helps visualize pending payments
    const time3 = getSlotTime(today, 2);
    appointments.push({
      id: 'seed-3',
      staffId: MOCK_STAFF[1].id,
      patientName: 'Jane Smith',
      patientPhone: '555-9876',
      patientEmail: 'jane@test.com',
      startDateTime: time3.toISOString(),
      endDateTime: addMinutes(time3, SLOT_DURATION_MINUTES).toISOString(),
      status: AppointmentStatus.BOOKED,
      paymentStatus: PaymentStatus.UNPAID,
      isGuest: true,
      createdAt: new Date().toISOString()
    });

    // 4. Booked & Paid (Tomorrow, Slot 1 - approx 09:55) for Staff 3
    const time4 = getSlotTime(tomorrow, 1);
    appointments.push({
      id: 'seed-4',
      staffId: MOCK_STAFF[2].id,
      patientName: 'Michael Brown',
      patientPhone: '555-4567',
      patientEmail: 'mike@test.com',
      startDateTime: time4.toISOString(),
      endDateTime: addMinutes(time4, SLOT_DURATION_MINUTES).toISOString(),
      status: AppointmentStatus.BOOKED,
      paymentStatus: PaymentStatus.PAID,
      isGuest: true,
      createdAt: new Date().toISOString()
    });

    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
  }
};

export const getUsers = (): User[] => {
  const str = localStorage.getItem(USERS_KEY);
  return str ? JSON.parse(str) : [];
};

export const getStaff = (): Staff[] => {
  const users = getUsers();
  return users.filter((u): u is Staff => u.role === UserRole.PHYSIO);
};

export const getAppointments = (): Appointment[] => {
  const str = localStorage.getItem(APPOINTMENTS_KEY);
  return str ? JSON.parse(str) : [];
};

export const saveAppointment = (appt: Appointment) => {
  const appts = getAppointments();
  appts.push(appt);
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appts));
};

export const updateAppointment = (appt: Appointment) => {
  const appts = getAppointments();
  const idx = appts.findIndex(a => a.id === appt.id);
  if (idx !== -1) {
    appts[idx] = appt;
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appts));
  }
};