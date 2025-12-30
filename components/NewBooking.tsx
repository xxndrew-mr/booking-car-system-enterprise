import React, { useState, useEffect } from 'react';
import { User, Booking, BookingStatus, UserRole, Car } from '../types';
import { generateBookingPurpose } from '../services/geminiService';
import { Sparkles, Calendar, MapPin, Clock, Car as CarIcon, X, ChevronRight, Check } from 'lucide-react';

interface NewBookingProps {
  currentUser: User;
  cars: Car[];
  existingBookings: Booking[];
  onSubmit: (booking: Omit<Booking, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  initialData: {
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
  };
  bookingToEdit?: Booking | null;
}

export const NewBooking: React.FC<NewBookingProps> = ({ 
  currentUser, 
  cars,
  existingBookings,
  onSubmit, 
  onCancel, 
  initialData,
  bookingToEdit
}) => {
  // Determine initial state based on editing vs creating
  const [step, setStep] = useState<'SELECT_CAR' | 'DETAILS'>(bookingToEdit ? 'DETAILS' : 'SELECT_CAR');
  
  // Find car if editing
  const initialCar = bookingToEdit?.carId 
    ? cars.find(c => c.id === bookingToEdit.carId) || null 
    : null;
    
  const [selectedCar, setSelectedCar] = useState<Car | null>(initialCar);

  // Form State - Pre-fill if editing
  const [destination, setDestination] = useState(bookingToEdit?.destination || '');
  const [roughNotes, setRoughNotes] = useState('');
  const [purpose, setPurpose] = useState(bookingToEdit?.purpose || '');
  
  // Date State - Use booking data if editing, otherwise initialData from calendar
  const [startDate, setStartDate] = useState(bookingToEdit?.startDate || initialData.startDate);
  const [startTime, setStartTime] = useState(bookingToEdit?.startTime || initialData.startTime);
  const [endDate, setEndDate] = useState(bookingToEdit?.startDate || initialData.endDate); // Assuming single day for simplicity unless stored otherwise
  const [endTime, setEndTime] = useState(bookingToEdit?.endTime || initialData.endTime);
  
  const [isGenerating, setIsGenerating] = useState(false);

  // Check Availability Logic
  const checkAvailability = (carId: string) => {
    const startA = new Date(`${startDate}T${startTime}`).getTime();
    const endA = new Date(`${endDate}T${endTime}`).getTime();

    const carBookings = existingBookings.filter(b => 
        b.carId === carId && 
        b.id !== bookingToEdit?.id && // Exclude self if editing
        b.status !== BookingStatus.REJECTED && 
        b.status !== BookingStatus.COMPLETED
    );

    for (const b of carBookings) {
        const startB = new Date(`${b.startDate}T${b.startTime}`).getTime();
        const endB = new Date(`${b.startDate}T${b.endTime}`).getTime();
        
        if (startA < endB && endA > startB) {
            return false;
        }
    }
    return true;
  };

  const handleGeneratePurpose = async () => {
    if (!destination || !roughNotes) return;
    setIsGenerating(true);
    const refined = await generateBookingPurpose(destination, roughNotes);
    setPurpose(refined);
    setIsGenerating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Determine status: if editing, reset to Pending (unless user is approving authority, but keep simple)
    // If user is GM, go to Pending GA. Else Pending Manager.
    let initialStatus = BookingStatus.PENDING_MANAGER;
    if (currentUser.role === UserRole.GM) {
      initialStatus = BookingStatus.PENDING_GA;
    }
    
    // If we are editing, we might want to preserve status IF fields didn't change drastically, 
    // but for safety, any edit usually re-triggers approval.
    // However, if we simply want to allow updates, let's keep the logic consistent.

    onSubmit({
      userId: currentUser.id,
      userName: currentUser.name,
      userDepartment: currentUser.department,
      carId: selectedCar?.id || null,
      destination,
      purpose: purpose || roughNotes,
      startDate,
      startTime,
      endTime, 
      status: initialStatus 
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              {bookingToEdit ? 'Edit Booking' : (step === 'SELECT_CAR' ? 'Select Vehicle' : 'Trip Details')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 flex items-center gap-2">
              <Clock size={14} />
              {startDate} {startTime} - {endDate !== startDate ? endDate + ' ' : ''}{endTime}
            </p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
          
          {step === 'SELECT_CAR' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cars.map(car => {
                const isAvailable = checkAvailability(car.id);
                return (
                  <button
                    key={car.id}
                    onClick={() => {
                        if (isAvailable) {
                            setSelectedCar(car);
                            setStep('DETAILS');
                        }
                    }}
                    disabled={!isAvailable}
                    className={`relative flex items-start p-4 rounded-xl border-2 transition-all duration-200 text-left
                      ${!isAvailable 
                        ? 'bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed' 
                        : 'bg-white border-gray-200 hover:border-blue-500 hover:shadow-md cursor-pointer group'}
                    `}
                  >
                    <div className="h-20 w-24 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden mr-4">
                       <img src={car.imageUrl} className={`h-full w-full object-cover ${!isAvailable && 'grayscale'}`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{car.name}</h3>
                      <p className="text-sm text-gray-500">{car.plateNumber}</p>
                      <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-2 inline-block">{car.type}</span>
                      
                      {!isAvailable && (
                        <div className="mt-2 text-xs font-bold text-red-500 uppercase flex items-center gap-1">
                           <X size={12} /> Unavailable
                        </div>
                      )}
                      {isAvailable && (
                        <div className="mt-2 text-xs font-bold text-green-600 uppercase flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Check size={12} /> Select Unit
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 'DETAILS' && (
             <form id="booking-form" onSubmit={handleSubmit} className="space-y-6">
                
                {/* Selected Car Summary */}
                <div className="flex items-center justify-between bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-16 bg-blue-200 rounded overflow-hidden shrink-0">
                            <img src={selectedCar?.imageUrl} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">{selectedCar?.name}</p>
                            <p className="text-xs text-blue-600">{selectedCar?.plateNumber}</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => setStep('SELECT_CAR')} className="text-xs font-medium text-blue-600 hover:underline shrink-0">Change</button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Start</label>
                        <div className="flex gap-2">
                            <input type="date" className="w-full rounded border-gray-300 text-sm p-2" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                            <input type="time" className="w-24 rounded border-gray-300 text-sm p-2" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                        </div>
                   </div>
                   <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">End</label>
                        <div className="flex gap-2">
                            <input type="date" className="w-full rounded border-gray-300 text-sm p-2" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                            <input type="time" className="w-24 rounded border-gray-300 text-sm p-2" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                        </div>
                   </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., PT Mitra Solusi, Cikarang"
                      className="pl-10 w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-xl border border-indigo-100">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-indigo-900">Purpose (AI Assistant)</label>
                    <button 
                      type="button"
                      onClick={handleGeneratePurpose}
                      disabled={isGenerating || !destination || !roughNotes}
                      className="flex items-center text-xs font-bold text-white bg-indigo-600 px-3 py-1.5 rounded-full hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm shrink-0"
                    >
                      <Sparkles size={14} className="mr-1.5" />
                      {isGenerating ? 'Refining...' : 'AI Refine'}
                    </button>
                  </div>
                  
                  <textarea 
                    className="w-full rounded-lg border-gray-300 border p-3 text-sm focus:ring-2 focus:ring-indigo-500 mb-3 bg-white/80"
                    rows={2}
                    placeholder={bookingToEdit ? "Add rough notes to update purpose..." : "Rough notes: e.g. 'client meeting quarterly review'"}
                    value={roughNotes}
                    onChange={(e) => setRoughNotes(e.target.value)}
                  />
                  
                  {(purpose || bookingToEdit?.purpose) && (
                    <div className="bg-white p-3 rounded-lg border border-indigo-200 shadow-sm">
                      <p className="text-gray-800 text-sm font-medium">{purpose}</p>
                    </div>
                  )}
                </div>
             </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
             <button onClick={onCancel} className="px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">Cancel</button>
             {step === 'SELECT_CAR' ? (
                <button disabled className="px-5 py-2 text-sm font-medium text-gray-400 bg-gray-200 rounded-lg cursor-not-allowed">Select a Vehicle</button>
             ) : (
                <button type="submit" form="booking-form" className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm">
                    {bookingToEdit ? 'Update Booking' : 'Confirm Booking'}
                </button>
             )}
        </div>

      </div>
    </div>
  );
};