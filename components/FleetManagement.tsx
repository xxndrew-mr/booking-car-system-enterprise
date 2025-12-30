import React, { useState } from 'react';
import { Car } from '../types';
import { Plus, Edit2, Trash2, X, Car as CarIcon, CheckCircle, AlertTriangle, Image as ImageIcon } from 'lucide-react';

interface FleetManagementProps {
  cars: Car[];
  onSave: (car: Car) => void;
  onDelete: (carId: string) => void;
}

export const FleetManagement: React.FC<FleetManagementProps> = ({ cars, onSave, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Car>>({
    name: '',
    plateNumber: '',
    type: 'VAN',
    imageUrl: '',
    status: 'AVAILABLE'
  });

  const handleOpenModal = (car?: Car) => {
    if (car) {
      setEditingCar(car);
      setFormData(car);
    } else {
      setEditingCar(null);
      setFormData({
        name: '',
        plateNumber: '',
        type: 'VAN',
        imageUrl: '',
        status: 'AVAILABLE'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const carToSave = {
        ...formData,
        id: editingCar ? editingCar.id : Math.random().toString(36).substr(2, 9),
        // Ensure status is valid type
        status: formData.status as 'AVAILABLE' | 'MAINTENANCE' | 'IN_USE'
    } as Car;

    onSave(carToSave);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this vehicle?')) {
      onDelete(id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fleet Management</h1>
          <p className="text-gray-500">Manage company vehicles and their status.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
        >
          <Plus size={18} /> Add Vehicle
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map(car => (
          <div key={car.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-all">
            <div className="h-48 w-full bg-gray-100 relative overflow-hidden">
                {car.imageUrl ? (
                    <img src={car.imageUrl} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ImageIcon size={48} />
                    </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                    <button 
                        onClick={() => handleOpenModal(car)}
                        className="p-2 bg-white/90 backdrop-blur-sm text-blue-600 rounded-full hover:bg-blue-50 transition-colors shadow-sm"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button 
                        onClick={() => handleDelete(car.id)}
                        className="p-2 bg-white/90 backdrop-blur-sm text-red-600 rounded-full hover:bg-red-50 transition-colors shadow-sm"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
                <div className="absolute bottom-3 left-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-sm
                        ${car.status === 'AVAILABLE' ? 'bg-green-100/90 text-green-800' : 
                          car.status === 'MAINTENANCE' ? 'bg-red-100/90 text-red-800' : 'bg-blue-100/90 text-blue-800'}`}
                    >
                        {car.status}
                    </span>
                </div>
            </div>
            <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="font-bold text-lg text-gray-900">{car.name}</h3>
                        <p className="text-gray-500 font-mono text-sm">{car.plateNumber}</p>
                    </div>
                    <CarIcon className="text-gray-300" />
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-semibold">{car.type}</span>
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">
                {editingCar ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Name</label>
                    <input 
                        type="text" 
                        required
                        className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="e.g. Toyota Innova Zenix"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number</label>
                        <input 
                            type="text" 
                            required
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="B 1234 ABC"
                            value={formData.plateNumber}
                            onChange={e => setFormData({...formData, plateNumber: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select 
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            value={formData.type}
                            onChange={e => setFormData({...formData, type: e.target.value as any})}
                        >
                            <option value="VAN">VAN (MPV)</option>
                            <option value="SUV">SUV</option>
                            <option value="SEDAN">SEDAN</option>
                            <option value="TRUCK">TRUCK</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                    <input 
                        type="url" 
                        className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="https://..."
                        value={formData.imageUrl}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty for placeholder.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                    <div className="grid grid-cols-3 gap-2">
                        {['AVAILABLE', 'MAINTENANCE', 'IN_USE'].map(status => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setFormData({...formData, status: status as any})}
                                className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all
                                    ${formData.status === status 
                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                    }
                                `}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                    <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit"
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
                    >
                        Save Vehicle
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};