import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { MOCK_USERS, MOCK_CARS, INITIAL_BOOKINGS } from './constants';
import { User, Booking, BookingStatus, UserRole, Car as CarType } from './types';
import { Header } from './components/Header';
import { NewBooking } from './components/NewBooking';
import { ApprovalQueue } from './components/ApprovalQueue';
import { FleetManagement } from './components/FleetManagement';
import { StatusBadge } from './components/Badge';
import { Car, Clock, Calendar as CalendarIcon, Filter, Search, ChevronRight, MapPin, User as UserIcon, Pencil, Loader2 } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null); 
  const [isSSOMode, setIsSSOMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [currentView, setCurrentView] = useState('dashboard');
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [cars, setCars] = useState<CarType[]>(MOCK_CARS);
  
  // Responsive State
  const [isMobile, setIsMobile] = useState(false);

  // Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [modalInitialData, setModalInitialData] = useState({
    startDate: '', startTime: '09:00', endDate: '', endTime: '10:00'
  });
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  // --- 1. Identity & SSO Logic ---
  useEffect(() => {
    const initAuth = async () => {
        setIsLoading(true);
        
        // Check for User ID in URL (e.g., ?userId=u3) passed from Onda Works Hub
        const queryParams = new URLSearchParams(window.location.search);
        const externalUserId = queryParams.get('userId');

        if (externalUserId) {
            // PRODUCTION/SSO MODE
            // In a real Google Sheet integration, you would fetch the user details from the API here
            // using the externalUserId. For now, we map it to our mock database.
            const userFound = MOCK_USERS.find(u => u.id === externalUserId);
            if (userFound) {
                setCurrentUser(userFound);
                setIsSSOMode(true); // Disable "Simulate User" dropdown
            } else {
                alert("User ID not recognized in Fleet System. Please contact IT.");
                setCurrentUser(MOCK_USERS[0]); // Fallback safe
            }
        } else {
            // DEV MODE (Standalone)
            setCurrentUser(MOCK_USERS[0]);
            setIsSSOMode(false);
        }
        setIsLoading(false);
    };

    initAuth();
    
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // --- 2. View Enforcement Logic ---
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.role === UserRole.SECURITY) {
      setCurrentView('security');
    } else if (currentView === 'security') {
      setCurrentView('dashboard');
    }
    // Enforce GA view restriction if user changes
    if (currentView === 'fleet' && currentUser.role !== UserRole.GA) {
        setCurrentView('dashboard');
    }
  }, [currentUser, currentView]);

  // --- Handlers ---

  const handleUserChange = (userId: string) => {
    // Only allow manual change if NOT in SSO mode
    if (isSSOMode) return; 
    const user = MOCK_USERS.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const handleSaveBooking = (bookingData: Omit<Booking, 'id' | 'createdAt'>) => {
    /* 
       NOTE FOR GOOGLE SHEETS INTEGRATION:
       Replace this local state update with an API call:
       await fetch('YOUR_GOOGLE_SCRIPT_URL', {
           method: 'POST',
           body: JSON.stringify({ action: 'createBooking', data: bookingData })
       });
    */
    if (editingBooking) {
        setBookings(prev => prev.map(b => 
            b.id === editingBooking.id ? { ...b, ...bookingData } : b
        ));
        setEditingBooking(null);
    } else {
        const newBooking: Booking = {
          ...bookingData,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString()
        };
        setBookings([newBooking, ...bookings]);
    }
    setIsBookingModalOpen(false);
  };

  const handleEditClick = (booking: Booking) => {
    setEditingBooking(booking);
    setIsBookingModalOpen(true);
  };

  const handleApprove = (bookingId: string, assignedCarId?: string) => {
    // NOTE: In production, send 'approve' action to Google Script
    setBookings(prev => prev.map(b => {
      if (b.id !== bookingId) return b;
      if (b.status === BookingStatus.PENDING_MANAGER) return { ...b, status: BookingStatus.PENDING_GA };
      if (b.status === BookingStatus.PENDING_GA) {
        if (assignedCarId) setCars(cars.map(c => c.id === assignedCarId ? {...c, status: 'IN_USE'} : c));
        return { ...b, status: BookingStatus.APPROVED, carId: assignedCarId || b.carId || null };
      }
      return b;
    }));
  };

  const handleReject = (bookingId: string) => {
    // NOTE: In production, send 'reject' action to Google Script
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: BookingStatus.REJECTED } : b));
  };

  const handleSaveCar = (car: CarType) => {
    // NOTE: In production, send 'saveCar' action to Google Script
    const existingIndex = cars.findIndex(c => c.id === car.id);
    if (existingIndex >= 0) {
        const updatedCars = [...cars];
        updatedCars[existingIndex] = car;
        setCars(updatedCars);
    } else {
        setCars([...cars, car]);
    }
  };

  const handleDeleteCar = (carId: string) => {
    // NOTE: In production, send 'deleteCar' action to Google Script
    setCars(cars.filter(c => c.id !== carId));
  };

  // --- Calendar Handlers ---

  const handleDateSelect = (selectInfo: any) => {
    const start = new Date(selectInfo.start);
    const end = new Date(selectInfo.end);
    setModalInitialData({ 
        startDate: start.toLocaleDateString('en-CA'), 
        startTime: start.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        endDate: end.toLocaleDateString('en-CA'), 
        endTime: end.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    });
    setEditingBooking(null);
    setIsBookingModalOpen(true);
  };

  const calendarEvents = bookings
    .filter(b => b.status !== BookingStatus.REJECTED)
    .map(b => {
        let color = '#3b82f6'; 
        if (b.status === BookingStatus.APPROVED) color = '#10b981';
        const carName = cars.find(c => c.id === b.carId)?.name || 'Unassigned';
        return {
            id: b.id,
            title: `${b.userName} - ${carName}`,
            start: `${b.startDate}T${b.startTime}`,
            end: `${b.startDate}T${b.endTime}`,
            backgroundColor: color,
            borderColor: color,
            extendedProps: { status: b.status, destination: b.destination }
        };
    });

  // --- Render ---

  if (isLoading || !currentUser) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Authenticating with Onda Fleet...</p>
          </div>
      );
  }

  const renderDashboard = () => (
    <div className="flex flex-col h-full lg:h-[calc(100vh-120px)] space-y-4 lg:space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Fleet Calendar</h1>
            <p className="text-sm text-gray-500">Drag on the calendar to book a vehicle.</p>
        </div>
        <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 bg-white px-3 py-1 rounded-full border border-gray-200">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Pending
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 bg-white px-3 py-1 rounded-full border border-gray-200">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span> Approved
            </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0 overflow-visible lg:overflow-hidden">
        <div className="order-2 lg:order-1 flex-1 bg-white p-2 sm:p-4 rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col min-h-[500px] lg:min-h-0">
            <div className="flex-1 h-full">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    key={isMobile ? 'mobile-cal' : 'desktop-cal'} 
                    initialView={isMobile ? "timeGridDay" : "timeGridWeek"}
                    headerToolbar={{
                        left: isMobile ? 'prev,next' : 'prev,next today',
                        center: 'title',
                        right: isMobile ? 'timeGridDay' : 'dayGridMonth,timeGridWeek,timeGridDay'
                    }}
                    selectable={true}
                    selectMirror={true}
                    dayMaxEvents={true}
                    weekends={true}
                    events={calendarEvents}
                    select={handleDateSelect}
                    height="100%"
                    slotMinTime="06:00:00"
                    slotMaxTime="20:00:00"
                    allDaySlot={false}
                    handleWindowResize={true}
                    dayHeaderFormat={isMobile ? { weekday: 'short', day: 'numeric' } : { weekday: 'short', month: 'numeric', day: 'numeric' }}
                    slotLabelFormat={{ hour: 'numeric', minute: '2-digit', hour12: false }}
                />
            </div>
        </div>
        <div className="order-1 lg:order-2 w-full lg:w-80 xl:w-96 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col shrink-0 h-[400px] lg:h-full">
            <div className="p-4 border-b border-gray-100 bg-gray-50 rounded-t-xl shrink-0">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    <Clock size={18} className="text-blue-600"/>
                    Recent Requests
                </h2>
            </div>
            <div className="overflow-y-auto p-4 space-y-3 flex-1 custom-scrollbar">
                {bookings.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">No bookings yet</div>
                ) : (
                    bookings.map(booking => (
                        <div key={booking.id} className="p-4 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all bg-white shadow-sm group relative">
                            <div className="flex justify-between items-start mb-2">
                                <StatusBadge status={booking.status} />
                                <span className="text-xs text-gray-400">{booking.startDate}</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1 flex items-start gap-1.5 leading-snug">
                                <MapPin size={14} className="mt-1 text-gray-400 shrink-0" />
                                {booking.destination}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 pl-5">
                                <Clock size={12} />
                                {booking.startTime} - {booking.endTime}
                            </div>
                            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50">
                                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                                    {booking.userName.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-gray-700 truncate">{booking.userName}</p>
                                    <p className="text-[10px] text-gray-400 truncate">{booking.userDepartment}</p>
                                </div>
                                {booking.carId && (
                                    <div className="hidden sm:flex items-center gap-1 text-[10px] font-medium bg-green-50 text-green-700 px-2 py-1 rounded shrink-0">
                                        <Car size={10} />
                                        <span className="truncate max-w-[80px]">{cars.find(c => c.id === booking.carId)?.plateNumber}</span>
                                    </div>
                                )}
                            </div>
                            {booking.status !== BookingStatus.REJECTED && booking.status !== BookingStatus.COMPLETED && (
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditClick(booking);
                                    }}
                                    className="absolute top-3 right-3 p-1.5 bg-white border border-gray-200 text-gray-500 rounded-md hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100 shadow-sm"
                                    title="Edit Booking"
                                >
                                    <Pencil size={14} />
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>
    </div>
  );

  const renderSecurityGate = () => {
    const today = new Date().toLocaleDateString('en-CA');
    const approvedToday = bookings.filter(b => 
        b.status === BookingStatus.APPROVED && 
        b.startDate === today
    );

    return (
        <div className="space-y-6 max-w-4xl mx-auto animate-in zoom-in-95 duration-300">
             <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                      <span className="relative flex h-3 w-3 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                      </span>
                      Security Gate Control
                  </h1>
                  <p className="text-slate-400 mt-1 text-sm">Active Monitoring</p>
                </div>
                <div className="text-left sm:text-right flex items-center gap-3 sm:block">
                  <p className="text-3xl sm:text-4xl font-bold text-green-400">{approvedToday.length}</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Vehicles Today</p>
                </div>
             </div>

             <div className="grid gap-4">
                {approvedToday.length === 0 && (
                    <div className="p-12 text-center text-gray-400 bg-white rounded-xl border-2 border-dashed border-gray-200">
                        <Car size={48} className="mx-auto mb-4 opacity-20" />
                        <p className="font-medium">No approved departures scheduled for today.</p>
                    </div>
                )}
                {approvedToday.map(b => {
                    const car = cars.find(c => c.id === b.carId);
                    return (
                        <div key={b.id} className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group">
                            <div className="flex items-start sm:items-center gap-4 sm:gap-6 flex-1 w-full">
                                <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg sm:text-xl group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                                  {car?.plateNumber.split(' ')[0]}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight truncate">{car?.plateNumber}</h3>
                                    <p className="text-sm sm:text-base text-gray-600 font-medium truncate">{car?.name}</p>
                                    <div className="mt-2 flex flex-col sm:flex-row flex-wrap sm:gap-x-6 gap-y-1 text-sm text-gray-500">
                                        <span className="truncate"><span className="font-semibold text-gray-900">Driver:</span> {b.userName}</span>
                                        <span className="truncate"><span className="font-semibold text-gray-900">Dest:</span> {b.destination}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-2 w-full md:w-auto pl-0 md:pl-6 md:border-l border-gray-100 pt-4 md:pt-0 border-t md:border-t-0">
                                <div className="text-left md:text-right">
                                  <span className="text-xs text-gray-400 uppercase font-semibold">Departure Time</span>
                                  <p className="text-lg sm:text-xl font-bold text-gray-900">{b.startTime}</p>
                                </div>
                                <span className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide">
                                  Authorized
                                </span>
                            </div>
                        </div>
                    );
                })}
             </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col">
      <Header 
        currentUser={currentUser} 
        currentView={currentView}
        onNavigate={(view) => {
            if (view === 'book') setCurrentView('dashboard');
            else setCurrentView(view);
        }}
        onUserChange={handleUserChange}
        allUsers={MOCK_USERS}
        isSSOMode={isSSOMode} // Pass SSO state
      />
      
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-hidden">
        {currentView === 'dashboard' && renderDashboard()}
        
        {currentView === 'approvals' && (
            <ApprovalQueue 
                bookings={bookings}
                currentUser={currentUser}
                cars={cars}
                onApprove={handleApprove}
                onReject={handleReject}
            />
        )}
        
        {currentView === 'security' && renderSecurityGate()}

        {currentView === 'fleet' && currentUser.role === UserRole.GA && (
            <FleetManagement
                cars={cars}
                onSave={handleSaveCar}
                onDelete={handleDeleteCar}
            />
        )}

        {/* Modal Logic */}
        {isBookingModalOpen && (
            <NewBooking 
                currentUser={currentUser}
                cars={cars}
                existingBookings={bookings}
                onSubmit={handleSaveBooking}
                onCancel={() => setIsBookingModalOpen(false)}
                initialData={modalInitialData}
                bookingToEdit={editingBooking}
            />
        )}
      </main>
    </div>
  );
}

export default App;