import React from 'react';
import { User, UserRole } from '../types';
import { 
  LayoutDashboard, 
  PlusCircle, 
  CheckSquare, 
  ShieldCheck, 
  LogOut, 
  Car,
  Building2
} from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentUser, onNavigate, currentView }) => {
  
  const navItemClass = (view: string) => `
    flex items-center w-full px-4 py-3 mb-2 rounded-lg transition-colors
    ${currentView === view ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800 hover:text-white'}
  `;

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col shadow-xl fixed left-0 top-0 z-10">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">
            O
          </div>
          <span className="text-xl font-bold tracking-tight">ONDA<span className="text-blue-400">FLEET</span></span>
        </div>
        <p className="text-xs text-slate-500 mt-1">PT Onda Mega Integra</p>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3">
        <button onClick={() => onNavigate('dashboard')} className={navItemClass('dashboard')}>
          <LayoutDashboard size={20} className="mr-3" />
          Dashboard
        </button>

        {/* Everyone can book */}
        <button onClick={() => onNavigate('book')} className={navItemClass('book')}>
          <PlusCircle size={20} className="mr-3" />
          New Booking
        </button>

        {/* Approvals - Managers, GM, GA */}
        {(currentUser.role === UserRole.MANAGER || currentUser.role === UserRole.GM || currentUser.role === UserRole.GA) && (
          <button onClick={() => onNavigate('approvals')} className={navItemClass('approvals')}>
            <CheckSquare size={20} className="mr-3" />
            Approvals
          </button>
        )}

        {/* Security View */}
        {(currentUser.role === UserRole.SECURITY) && (
          <button onClick={() => onNavigate('security')} className={navItemClass('security')}>
            <ShieldCheck size={20} className="mr-3" />
            Security Gate
          </button>
        )}
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3">
          <img src={currentUser.avatar} alt="User" className="w-10 h-10 rounded-full border-2 border-slate-700" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-500 truncate">{currentUser.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
};