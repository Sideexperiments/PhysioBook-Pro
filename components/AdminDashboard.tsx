import React, { useState, useEffect } from 'react';
import { format, isSameDay, addDays, startOfDay } from 'date-fns';
import { 
  Calendar as CalendarIcon, 
  Users, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  Sparkles,
  MoreVertical,
  XCircle,
  CheckCircle,
  Lock,
  Unlock,
  Plus
} from 'lucide-react';
import { User, Staff, Appointment, AppointmentStatus, PaymentStatus, UserRole, TimeSlot } from '../types';
import { getAppointments, getUsers, updateAppointment, saveAppointment } from '../services/db';
import { generateDailySlots } from '../utils/bookingLogic';
import { generateDailyBriefing } from '../services/geminiService';

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onLogout }) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loadingBriefing, setLoadingBriefing] = useState(false);
  
  // Modal States
  const [selectedSlotData, setSelectedSlotData] = useState<{slot: TimeSlot, staff: Staff} | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  
  // Form State for Walk-ins
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');

  const isAdmin = currentUser.role === UserRole.ADMIN;

  // Load data
  const refreshData = () => {
    setAppointments(getAppointments());
    const users = getUsers();
    setStaffList(users.filter(u => u.role === UserRole.PHYSIO) as Staff[]);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleGenerateBriefing = async () => {
    setLoadingBriefing(true);
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const text = await generateDailyBriefing(dateStr, appointments, staffList);
    setBriefing(text);
    setLoadingBriefing(false);
  };

  const handleSlotClick = (slot: TimeSlot, staff: Staff) => {
    setSelectedSlotData({ slot, staff });
    if (slot.status === 'available') {
      setShowBookingModal(true);
    } else if (slot.status === 'booked' || slot.status === 'blocked') {
      setShowManageModal(true);
    }
  };

  const handleWalkInBooking = () => {
    if (!selectedSlotData) return;
    
    const newAppt: Appointment = {
      id: crypto.randomUUID(),
      staffId: selectedSlotData.staff.id,
      patientName: walkInName || 'Walk-in Patient',
      patientPhone: walkInPhone,
      patientEmail: 'walkin@clinic.local',
      startDateTime: selectedSlotData.slot.startDateTime.toISOString(),
      endDateTime: new Date(selectedSlotData.slot.startDateTime.getTime() + 45 * 60000).toISOString(),
      status: AppointmentStatus.BOOKED,
      paymentStatus: PaymentStatus.UNPAID,
      isGuest: false,
      createdAt: new Date().toISOString()
    };

    saveAppointment(newAppt);
    refreshData();
    closeModals();
  };

  const handleBlockSlot = () => {
    if (!selectedSlotData) return;
    
    const blockAppt: Appointment = {
      id: crypto.randomUUID(),
      staffId: selectedSlotData.staff.id,
      patientName: 'BLOCKED',
      patientPhone: '',
      patientEmail: '',
      startDateTime: selectedSlotData.slot.startDateTime.toISOString(),
      endDateTime: new Date(selectedSlotData.slot.startDateTime.getTime() + 45 * 60000).toISOString(),
      status: AppointmentStatus.BLOCKED,
      paymentStatus: PaymentStatus.UNPAID, // Irrelevant for blocks
      isGuest: false,
      createdAt: new Date().toISOString()
    };

    saveAppointment(blockAppt);
    refreshData();
    closeModals();
  };

  const handleStatusChange = (status: AppointmentStatus) => {
    if (selectedSlotData?.slot.appointment) {
      updateAppointment({
        ...selectedSlotData.slot.appointment,
        status
      });
      refreshData();
      closeModals();
    }
  };

  const handlePaymentChange = (paymentStatus: PaymentStatus) => {
    if (selectedSlotData?.slot.appointment) {
      updateAppointment({
        ...selectedSlotData.slot.appointment,
        paymentStatus
      });
      refreshData();
      closeModals();
    }
  };

  const closeModals = () => {
    setShowBookingModal(false);
    setShowManageModal(false);
    setWalkInName('');
    setWalkInPhone('');
    setSelectedSlotData(null);
  };

  const displayedStaff = isAdmin 
    ? staffList 
    : staffList.filter(s => s.id === currentUser.id);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm z-10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-900 flex items-center">
              <CalendarIcon className="w-6 h-6 mr-2 text-blue-600" />
              Clinic Manager
            </h1>
            <span className="ml-4 px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium uppercase tracking-wide">
              {currentUser.role}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-right hidden sm:block">
              <div className="font-medium text-gray-900">{currentUser.name}</div>
              <div className="text-gray-500">{format(new Date(), 'EEEE, MMM do')}</div>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 space-y-4 md:space-y-0">
          <div className="flex items-center bg-white rounded-lg shadow-sm p-1">
            <button 
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
              className="p-2 hover:bg-gray-100 rounded-md text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-4 font-semibold text-gray-800 min-w-[150px] text-center">
              {format(selectedDate, 'MMM do, yyyy')}
            </div>
            <button 
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              className="p-2 hover:bg-gray-100 rounded-md text-gray-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button 
            onClick={handleGenerateBriefing}
            disabled={loadingBriefing}
            className="flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-70"
          >
            <Sparkles className={`w-4 h-4 ${loadingBriefing ? 'animate-spin' : ''}`} />
            <span>{loadingBriefing ? 'Analyzing...' : 'Generate Daily Briefing'}</span>
          </button>
        </div>

        {/* AI Briefing Card */}
        {briefing && (
          <div className="mb-8 bg-gradient-to-r from-violet-50 to-indigo-50 border border-indigo-100 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles className="w-32 h-32 text-indigo-600" />
            </div>
            <h3 className="text-indigo-900 font-bold mb-2 flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
              AI Daily Briefing
            </h3>
            <div className="prose prose-sm text-indigo-800 max-w-none whitespace-pre-wrap font-medium">
              {briefing}
            </div>
            <button 
              onClick={() => setBriefing(null)} 
              className="absolute top-2 right-2 text-indigo-400 hover:text-indigo-600"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Master Schedule Grid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid divide-x divide-gray-200" style={{ gridTemplateColumns: `auto repeat(${displayedStaff.length}, 1fr)` }}>
            
            {/* Header Row */}
            <div className="p-4 bg-gray-50 border-b border-gray-200 w-20 flex items-center justify-center text-gray-400 font-medium text-xs uppercase tracking-wider">
              Time
            </div>
            {displayedStaff.map(staff => (
              <div key={staff.id} className="p-4 bg-gray-50 border-b border-gray-200 text-center">
                <div className="font-semibold text-gray-900">{staff.name}</div>
                <div className="text-xs text-gray-500">{staff.specialty}</div>
              </div>
            ))}

            {/* Time Slots */}
            {generateDailySlots(selectedDate, [], displayedStaff[0]?.id || 'temp').map((timeRef, i) => (
              <React.Fragment key={i}>
                {/* Time Column */}
                <div className="py-3 flex items-center justify-center border-b border-gray-100 text-xs font-medium text-gray-500 bg-gray-50/50">
                  {timeRef.startTime}
                </div>

                {/* Staff Columns */}
                {displayedStaff.map(staff => {
                   // Generate fresh slots for this specific staff member
                   const staffSlots = generateDailySlots(selectedDate, appointments, staff.id);
                   const slot = staffSlots[i];
                   const appt = slot.appointment;
                   
                   let slotColor = 'bg-white hover:bg-gray-50';
                   let content = <div className="hidden group-hover:flex justify-center"><Plus className="w-5 h-5 text-gray-300"/></div>;

                   if (slot.status === 'blocked') {
                     slotColor = 'bg-gray-100 bg-diagonal-stripes';
                     content = <div className="flex items-center justify-center text-gray-400 text-xs font-medium"><Lock className="w-3 h-3 mr-1"/> BLOCKED</div>;
                   } else if (slot.status === 'booked') {
                     const isPaid = appt?.paymentStatus === PaymentStatus.PAID;
                     const isCompleted = appt?.status === AppointmentStatus.COMPLETED;
                     
                     slotColor = isCompleted ? 'bg-green-50 border-l-4 border-green-500' : 'bg-blue-50 border-l-4 border-blue-500';
                     content = (
                       <div className="text-left overflow-hidden">
                         <div className="font-semibold text-xs text-gray-900 truncate">{appt?.patientName}</div>
                         <div className="text-[10px] text-gray-500 flex items-center">
                            {isPaid && <span className="text-green-600 mr-1 flex items-center"><CheckCircle className="w-3 h-3 mr-0.5"/>Pd.</span>}
                            {!isPaid && <span className="text-orange-500 mr-1">Unpaid</span>}
                            {appt?.isGuest && <span className="bg-blue-100 text-blue-700 px-1 rounded-[2px]">New</span>}
                         </div>
                       </div>
                     );
                   }

                   return (
                     <div 
                        key={`${staff.id}-${i}`}
                        onClick={() => handleSlotClick(slot, staff)}
                        className={`p-2 border-b border-gray-100 cursor-pointer transition-colors h-16 group relative ${slotColor}`}
                     >
                       {content}
                     </div>
                   );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </main>

      {/* Available Slot Modal (Booking/Blocking) */}
      {showBookingModal && selectedSlotData && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Manage Slot</h3>
              <button onClick={closeModals}><XCircle className="w-6 h-6 text-gray-400 hover:text-gray-600"/></button>
            </div>
            
            <div className="mb-6 bg-gray-50 p-4 rounded-lg">
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-gray-500">Staff</span>
                 <span className="font-medium">{selectedSlotData.staff.name}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-500">Time</span>
                 <span className="font-medium">{selectedSlotData.slot.startTime} - {selectedSlotData.slot.endTime}</span>
               </div>
            </div>

            {isAdmin && (
              <div className="mb-6">
                <button 
                  onClick={handleBlockSlot}
                  className="w-full flex items-center justify-center p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:bg-gray-50 transition-all font-medium"
                >
                  <Lock className="w-4 h-4 mr-2" /> Block this time slot
                </button>
              </div>
            )}

            <div className="border-t border-gray-100 pt-6">
              <h4 className="font-semibold text-gray-900 mb-4">Walk-in Booking</h4>
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Patient Name" 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={walkInName}
                  onChange={e => setWalkInName(e.target.value)}
                />
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={walkInPhone}
                  onChange={e => setWalkInPhone(e.target.value)}
                />
                <button 
                  onClick={handleWalkInBooking}
                  disabled={!walkInName}
                  className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-semibold"
                >
                  Confirm Walk-in Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing Appointment Modal (Status/Payment) */}
      {showManageModal && selectedSlotData?.slot.appointment && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Appointment Details</h3>
              <button onClick={closeModals}><XCircle className="w-6 h-6 text-gray-400 hover:text-gray-600"/></button>
            </div>

            {selectedSlotData.slot.status === 'blocked' ? (
               <div className="text-center py-8">
                 <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-8 h-8 text-gray-400"/>
                 </div>
                 <h4 className="text-xl font-bold text-gray-900 mb-2">Slot Blocked</h4>
                 <p className="text-gray-500 mb-8">This time slot is marked as unavailable.</p>
                 <button 
                    onClick={() => handleStatusChange(AppointmentStatus.CANCELLED)} // "Cancelled" effectively deletes the blocking appointment logic-wise for visibility
                    className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center justify-center mx-auto"
                 >
                   <Unlock className="w-4 h-4 mr-2"/> Unblock Slot
                 </button>
               </div>
            ) : (
              <>
                <div className="bg-blue-50 p-4 rounded-lg mb-6 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-blue-800 text-sm">Patient</span>
                    <span className="font-bold text-blue-900">{selectedSlotData.slot.appointment.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-800 text-sm">Contact</span>
                    <span className="font-medium text-blue-900">{selectedSlotData.slot.appointment.patientPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-800 text-sm">Email</span>
                    <span className="font-medium text-blue-900">{selectedSlotData.slot.appointment.patientEmail}</span>
                  </div>
                  <div className="pt-2 mt-2 border-t border-blue-200 flex justify-between">
                    <span className="text-blue-800 text-sm">Time</span>
                    <span className="font-mono text-blue-900">{selectedSlotData.slot.startTime} - {selectedSlotData.slot.endTime}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-gray-500 uppercase">Payment Status</label>
                     <div className="flex flex-col space-y-2">
                       <button 
                         onClick={() => handlePaymentChange(PaymentStatus.PAID)}
                         className={`px-3 py-2 rounded-md text-sm font-medium transition-colors border ${
                           selectedSlotData.slot.appointment.paymentStatus === PaymentStatus.PAID
                           ? 'bg-green-100 text-green-800 border-green-200' 
                           : 'bg-white text-gray-600 border-gray-200 hover:border-green-300'
                         }`}
                       >
                         Mark Paid
                       </button>
                       <button 
                         onClick={() => handlePaymentChange(PaymentStatus.UNPAID)}
                         className={`px-3 py-2 rounded-md text-sm font-medium transition-colors border ${
                           selectedSlotData.slot.appointment.paymentStatus === PaymentStatus.UNPAID
                           ? 'bg-orange-100 text-orange-800 border-orange-200' 
                           : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300'
                         }`}
                       >
                         Mark Unpaid
                       </button>
                     </div>
                   </div>

                   <div className="space-y-2">
                     <label className="text-xs font-semibold text-gray-500 uppercase">Appointment Status</label>
                     <div className="flex flex-col space-y-2">
                       <button 
                         onClick={() => handleStatusChange(AppointmentStatus.COMPLETED)}
                         className={`px-3 py-2 rounded-md text-sm font-medium transition-colors border ${
                           selectedSlotData.slot.appointment.status === AppointmentStatus.COMPLETED
                           ? 'bg-blue-100 text-blue-800 border-blue-200' 
                           : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                         }`}
                       >
                         Complete
                       </button>
                       <button 
                         onClick={() => handleStatusChange(AppointmentStatus.CANCELLED)}
                         className="px-3 py-2 rounded-md text-sm font-medium transition-colors border bg-white text-red-600 border-gray-200 hover:bg-red-50 hover:border-red-200"
                       >
                         Cancel Booking
                       </button>
                     </div>
                   </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Custom Styles for stripes */}
      <style>{`
        .bg-diagonal-stripes {
          background-image: linear-gradient(45deg, #f3f4f6 25%, #e5e7eb 25%, #e5e7eb 50%, #f3f4f6 50%, #f3f4f6 75%, #e5e7eb 75%, #e5e7eb 100%);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;