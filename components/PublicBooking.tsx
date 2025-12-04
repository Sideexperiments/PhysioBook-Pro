import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, User as UserIcon, CheckCircle, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Staff, TimeSlot, Appointment, UserRole, AppointmentStatus, PaymentStatus } from '../types';
import { generateDailySlots, getWeekDays } from '../utils/bookingLogic';
import { getAppointments, saveAppointment, getStaff } from '../services/db';

interface PublicBookingProps {
  onNavigateLogin: () => void;
}

const PublicBooking: React.FC<PublicBookingProps> = ({ onNavigateLogin }) => {
  const [step, setStep] = useState<number>(1);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [completedAppt, setCompletedAppt] = useState<Appointment | null>(null);

  useEffect(() => {
    setStaffList(getStaff() as Staff[]);
    setAppointments(getAppointments());
  }, []);

  const handleBook = () => {
    if (!selectedStaff || !selectedSlot) return;

    const newAppt: Appointment = {
      id: crypto.randomUUID(),
      staffId: selectedStaff.id,
      patientName: formData.name,
      patientEmail: formData.email,
      patientPhone: formData.phone,
      startDateTime: selectedSlot.startDateTime.toISOString(),
      endDateTime: new Date(selectedSlot.startDateTime.getTime() + 45 * 60000).toISOString(),
      status: AppointmentStatus.BOOKED,
      paymentStatus: PaymentStatus.UNPAID,
      isGuest: true,
      createdAt: new Date().toISOString()
    };

    saveAppointment(newAppt);
    setCompletedAppt(newAppt);
    setStep(5);
  };

  const renderStaffSelection = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Select a Physiotherapist</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staffList.map(staff => (
          <button
            key={staff.id}
            onClick={() => { setSelectedStaff(staff); setStep(2); }}
            className="flex flex-col items-center p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md hover:border-blue-500 transition-all group"
          >
            <img src={staff.avatar} alt={staff.name} className="w-24 h-24 rounded-full object-cover mb-4 grayscale group-hover:grayscale-0 transition-all" />
            <h3 className="text-lg font-semibold text-gray-900">{staff.name}</h3>
            <p className="text-sm text-gray-500">{staff.specialty}</p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderDateSelection = () => {
    const weekDays = getWeekDays();
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Select a Date</h2>
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {weekDays.map((date) => {
            const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            return (
              <button
                key={date.toString()}
                onClick={() => setSelectedDate(date)}
                className={`flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 transition-all ${
                  isSelected 
                  ? 'border-blue-600 bg-blue-50 text-blue-700' 
                  : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
              >
                <span className="text-sm font-medium uppercase">{format(date, 'EEE')}</span>
                <span className="text-3xl font-bold">{format(date, 'd')}</span>
              </button>
            );
          })}
        </div>
        <div className="flex justify-between mt-6">
           <button onClick={() => setStep(1)} className="text-gray-500 hover:text-gray-900 flex items-center"><ChevronLeft className="w-4 h-4 mr-1"/> Back</button>
           <button onClick={() => setStep(3)} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center">Next <ChevronRight className="w-4 h-4 ml-1"/></button>
        </div>
      </div>
    );
  };

  const renderTimeSelection = () => {
    if (!selectedStaff) return null;
    const slots = generateDailySlots(selectedDate, appointments, selectedStaff.id);
    
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Select a Time</h2>
        <div className="p-4 bg-blue-50 rounded-lg mb-4 flex items-center text-blue-800">
           <UserIcon className="w-5 h-5 mr-2" />
           <span className="font-medium">{selectedStaff.name}</span>
           <span className="mx-2">•</span>
           <span>{format(selectedDate, 'EEEE, MMM do')}</span>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {slots.map(slot => {
            const isAvailable = slot.status === 'available';
            const isSelected = selectedSlot?.id === slot.id;
            
            return (
              <button
                key={slot.id}
                disabled={!isAvailable}
                onClick={() => setSelectedSlot(slot)}
                className={`p-4 rounded-lg border text-center transition-all ${
                  isSelected 
                    ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 ring-offset-1'
                    : isAvailable 
                      ? 'bg-white border-gray-200 hover:border-blue-400 text-gray-900'
                      : 'bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className="text-lg font-bold">{slot.startTime}</div>
                <div className="text-xs mt-1 capitalize">{slot.status}</div>
              </button>
            );
          })}
        </div>
        <div className="flex justify-between mt-8">
           <button onClick={() => setStep(2)} className="text-gray-500 hover:text-gray-900 flex items-center"><ChevronLeft className="w-4 h-4 mr-1"/> Back</button>
           <button 
             disabled={!selectedSlot}
             onClick={() => setStep(4)} 
             className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
            >
              Next <ChevronRight className="w-4 h-4 ml-1"/>
            </button>
        </div>
      </div>
    );
  };

  const renderForm = () => (
    <div className="max-w-md mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Your Details</h2>
      
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input 
            type="text" 
            required
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input 
            type="email" 
            required
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input 
            type="tel" 
            required
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
          />
        </div>

        <div className="pt-4 border-t border-gray-100">
           <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Service</span>
              <span className="font-medium">Physiotherapy (45 min)</span>
           </div>
           <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Date</span>
              <span className="font-medium">{format(selectedDate, 'MMM do, yyyy')}</span>
           </div>
           <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Time</span>
              <span className="font-medium">{selectedSlot?.startTime} - {selectedSlot?.endTime}</span>
           </div>
           <div className="flex justify-between text-sm mt-4 pt-2 border-t font-bold text-gray-900">
              <span>Total to Pay (at Clinic)</span>
              <span>$85.00</span>
           </div>
        </div>
      </div>

      <div className="flex justify-between">
           <button onClick={() => setStep(3)} className="text-gray-500 hover:text-gray-900 flex items-center"><ChevronLeft className="w-4 h-4 mr-1"/> Back</button>
           <button 
             onClick={handleBook}
             disabled={!formData.name || !formData.email || !formData.phone}
             className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-300 font-semibold shadow-lg shadow-green-200 transition-all"
            >
              Confirm Booking
            </button>
      </div>
    </div>
  );

  const renderConfirmation = () => (
    <div className="max-w-md mx-auto text-center space-y-6 py-10">
      <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900">Booking Confirmed!</h2>
      <p className="text-gray-600">
        Thank you, {completedAppt?.patientName}. Your appointment with {selectedStaff?.name} is set for {format(new Date(completedAppt?.startDateTime || ''), 'MMM do')} at {format(new Date(completedAppt?.startDateTime || ''), 'HH:mm')}.
      </p>
      
      <div className="bg-blue-50 p-6 rounded-xl text-left space-y-4 border border-blue-100">
        <h3 className="font-semibold text-blue-900 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2"/> Note:
        </h3>
        <p className="text-sm text-blue-800">
          Payment is due at the clinic upon arrival. Please arrive 10 minutes early.
        </p>
      </div>

      <div className="pt-8">
        <p className="text-sm text-gray-500 mb-4">Book faster next time?</p>
        <button className="text-blue-600 font-semibold hover:underline" onClick={onNavigateLogin}>Create an Account or Login</button>
      </div>
      
       <button onClick={() => window.location.reload()} className="mt-8 text-gray-500 text-sm underline">Book Another</button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {step === 1 && renderStaffSelection()}
      {step === 2 && renderDateSelection()}
      {step === 3 && renderTimeSelection()}
      {step === 4 && renderForm()}
      {step === 5 && renderConfirmation()}
    </div>
  );
};

export default PublicBooking;