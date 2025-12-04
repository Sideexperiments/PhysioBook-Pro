import { 
  addMinutes, 
  setHours, 
  setMinutes, 
  format, 
  isSameDay, 
  isAfter, 
  isBefore, 
  startOfDay,
  parseISO
} from 'date-fns';
import { 
  CLINIC_OPEN_TIME, 
  CLINIC_CLOSE_TIME, 
  SLOT_DURATION_MINUTES, 
  BREAK_DURATION_MINUTES 
} from '../constants';
import { Appointment, TimeSlot, AppointmentStatus } from '../types';

export const generateDailySlots = (date: Date, appointments: Appointment[], staffId: string): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const dayStart = startOfDay(date);
  
  const [openHour, openMinute] = CLINIC_OPEN_TIME.split(':').map(Number);
  const [closeHour, closeMinute] = CLINIC_CLOSE_TIME.split(':').map(Number);

  let currentTime = setMinutes(setHours(dayStart, openHour), openMinute);
  const endTime = setMinutes(setHours(dayStart, closeHour), closeMinute);

  let slotIndex = 0;

  while (true) {
    const slotEnd = addMinutes(currentTime, SLOT_DURATION_MINUTES);
    
    // If the slot ends after closing time, stop generating
    if (isAfter(slotEnd, endTime)) {
      break;
    }

    // Check availability
    const existingAppt = appointments.find(appt => {
      if (appt.staffId !== staffId) return false;
      if (appt.status === AppointmentStatus.CANCELLED) return false;
      
      const apptStart = parseISO(appt.startDateTime);
      // Simple exact match check since grid is rigid
      // In a flexible system, we'd check overlaps
      return isSameDay(apptStart, date) && 
             format(apptStart, 'HH:mm') === format(currentTime, 'HH:mm');
    });

    const isPast = isBefore(currentTime, new Date());

    slots.push({
      id: `slot-${staffId}-${format(currentTime, 'HHmm')}`,
      startTime: format(currentTime, 'HH:mm'),
      endTime: format(slotEnd, 'HH:mm'),
      startDateTime: currentTime,
      status: existingAppt 
        ? (existingAppt.status === AppointmentStatus.BLOCKED ? 'blocked' : 'booked') 
        : (isPast ? 'past' : 'available'),
      appointment: existingAppt
    });

    // Advance time: Slot + Break
    currentTime = addMinutes(slotEnd, BREAK_DURATION_MINUTES);
    slotIndex++;
  }

  return slots;
};

export const getWeekDays = (startDate: Date = new Date(), days: number = 7): Date[] => {
  const dates = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
};