import React from 'react';
import { Booking, BookingStatus, Car, UserRole, User } from '../types';
import { StatusBadge } from './Badge';
import { CheckCircle, XCircle, Truck } from 'lucide-react';

interface ApprovalQueueProps {
  bookings: Booking[];
  currentUser: User;
  cars: Car[];
  onApprove: (id: string, carId?: string) => void;
  onReject: (id: string) => void;
}

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({ 
  bookings, 
  currentUser, 
  cars,
  onApprove, 
  onReject 
}) => {
  
  // Filter relevant bookings based on role
  const queue = bookings.filter(b => {
    if (currentUser.role === UserRole.MANAGER) return b.status === BookingStatus.PENDING_MANAGER;
    if (currentUser.role === UserRole.GM) return b.status === BookingStatus.PENDING_MANAGER; // GM acts as Manager for subordinates
    if (currentUser.role === UserRole.GA) return b.status === BookingStatus.PENDING_GA;
    return false;
  });

  const [selectedCar, setSelectedCar] = React.useState<string>("");

  if (queue.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="text-green-600" size={32} />
        </div>
        <h3 className="text-lg font-medium text-gray-900">All Caught Up!</h3>
        <p className="text-gray-500">No pending approvals for your review.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Pending Approvals ({queue.length})</h2>
      
      <div className="grid gap-4">
        {queue.map(booking => (
          <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{booking.destination}</h3>
                  <p className="text-sm text-gray-500">{booking.startDate} • {booking.startTime} - {booking.endTime}</p>
                </div>
                <div className="self-start sm:self-auto">
                    <StatusBadge status={booking.status} />
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <p className="text-sm text-gray-700"><span className="font-medium">Requester:</span> {booking.userName} ({booking.userDepartment})</p>
                <p className="text-sm text-gray-700 mt-1"><span className="font-medium">Purpose:</span> {booking.purpose}</p>
              </div>

              {/* GA needs to select a car */}
              {currentUser.role === UserRole.GA && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Truck size={16} /> Assign Vehicle
                  </label>
                  <select 
                    className="w-full sm:w-64 rounded-lg border-gray-300 border p-2 text-sm focus:ring-2 focus:ring-blue-500"
                    onChange={(e) => setSelectedCar(e.target.value)}
                    defaultValue=""
                  >
                    <option value="" disabled>Select a vehicle...</option>
                    {cars.filter(c => c.status === 'AVAILABLE').map(car => (
                      <option key={car.id} value={car.id}>
                        {car.name} - {car.plateNumber} ({car.type})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col justify-center gap-3 border-t lg:border-t-0 lg:border-l border-gray-100 pt-4 lg:pt-0 lg:pl-6 w-full lg:w-40 shrink-0">
              <button 
                onClick={() => onApprove(booking.id, currentUser.role === UserRole.GA ? selectedCar : undefined)}
                disabled={currentUser.role === UserRole.GA && !selectedCar}
                className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full"
              >
                <CheckCircle size={16} className="mr-2" />
                Approve
              </button>
              <button 
                onClick={() => onReject(booking.id)}
                className="flex items-center justify-center px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors w-full"
              >
                <XCircle size={16} className="mr-2" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};