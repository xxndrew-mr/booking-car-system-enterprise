import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { 
  LayoutDashboard, 
  CheckSquare, 
  ShieldCheck,
  Car,
  Menu,
  X,
  User as UserIcon,
  Settings,
  Truck
} from 'lucide-react';

interface HeaderProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  currentView: string;
  onUserChange: (userId: string) => void;
  allUsers: User[];
  isSSOMode?: boolean; // New prop to control visibility of debug tools
}

export const Header: React.FC<HeaderProps> = ({ 
  currentUser, 
  onNavigate, 
  currentView, 
  onUserChange, 
  allUsers,
  isSSOMode = false
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isSecurity = currentUser.role === UserRole.SECURITY;
  const isGA = currentUser.role === UserRole.GA;

  const navItemClass = (view: string) => `
    flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors
    ${currentView === view 
      ? 'bg-blue-50 text-blue-700' 
      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
  `;

  const handleMobileNavigate = (view: string) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo & Desktop Nav Wrapper */}
          <div className="flex items-center gap-4 md:gap-8 flex-1 overflow-hidden">
            <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => !isSecurity && onNavigate('dashboard')}>
              <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-sm shrink-0">
                <Car size={20} className="md:w-6 md:h-6" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-base md:text-lg font-bold tracking-tight text-gray-900 leading-tight truncate">Booking Mobil</span>
                <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wide truncate">PT. Onda Mega Integra</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            {!isSecurity && (
              <nav className="hidden md:flex items-center gap-1 ml-4">
                <button onClick={() => onNavigate('dashboard')} className={navItemClass('dashboard')}>
                  <LayoutDashboard size={18} className="mr-2" />
                  Dashboard
                </button>

                {(currentUser.role === UserRole.MANAGER || currentUser.role === UserRole.GM || currentUser.role === UserRole.GA) && (
                  <button onClick={() => onNavigate('approvals')} className={navItemClass('approvals')}>
                    <CheckSquare size={18} className="mr-2" />
                    Approvals
                  </button>
                )}

                {isGA && (
                  <button onClick={() => onNavigate('fleet')} className={navItemClass('fleet')}>
                    <Truck size={18} className="mr-2" />
                    Fleet
                  </button>
                )}
              </nav>
            )}

            {/* Security Badge (Desktop) */}
            {isSecurity && (
               <div className="hidden md:flex items-center text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 ml-4">
                  <ShieldCheck size={16} className="mr-2" />
                  <span className="text-xs font-bold uppercase tracking-wide">Security Gate Terminal</span>
               </div>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            
            {/* Desktop User Tools */}
            <div className="hidden md:flex items-center gap-4">
               {/* Role Switcher - HIDDEN IN SSO MODE */}
               {!isSSOMode && (
                   <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 pr-3 border border-gray-200">
                      <span className="text-[10px] font-semibold text-gray-500 uppercase px-2">Simulate</span>
                      <select 
                         className="text-sm bg-transparent border-none focus:ring-0 text-gray-700 font-medium py-0 pl-0 cursor-pointer outline-none"
                         value={currentUser.id}
                         onChange={(e) => onUserChange(e.target.value)}
                      >
                         {allUsers.map(u => (
                             <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                         ))}
                      </select>
                   </div>
               )}

               {/* User Profile */}
               <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                 <div className="text-right">
                   <p className="text-sm font-medium text-gray-900 leading-none">{currentUser.name}</p>
                   <p className="text-xs text-gray-500 mt-1">{currentUser.role}</p>
                 </div>
                 <img 
                   src={currentUser.avatar} 
                   alt="Profile" 
                   className="h-9 w-9 rounded-full bg-gray-100 border border-gray-200 object-cover" 
                 />
               </div>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-in slide-in-from-top-5 duration-200 absolute w-full shadow-lg z-50">
          <div className="px-4 py-4 space-y-4">
             
             {/* User Info Card */}
             <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <img src={currentUser.avatar} className="h-10 w-10 rounded-full object-cover" />
                <div>
                   <p className="font-medium text-gray-900">{currentUser.name}</p>
                   <p className="text-xs text-gray-500">{currentUser.role} • {currentUser.department}</p>
                </div>
             </div>

             {/* Navigation Links */}
             {!isSecurity && (
               <div className="space-y-1">
                 <button 
                    onClick={() => handleMobileNavigate('dashboard')} 
                    className={`w-full justify-start ${navItemClass('dashboard')}`}
                 >
                    <LayoutDashboard size={18} className="mr-3" /> Dashboard
                 </button>
                 
                 {(currentUser.role === UserRole.MANAGER || currentUser.role === UserRole.GM || currentUser.role === UserRole.GA) && (
                   <button 
                      onClick={() => handleMobileNavigate('approvals')} 
                      className={`w-full justify-start ${navItemClass('approvals')}`}
                   >
                      <CheckSquare size={18} className="mr-3" /> Approvals
                   </button>
                 )}

                 {isGA && (
                   <button 
                      onClick={() => handleMobileNavigate('fleet')} 
                      className={`w-full justify-start ${navItemClass('fleet')}`}
                   >
                      <Truck size={18} className="mr-3" /> Fleet Management
                   </button>
                 )}
               </div>
             )}
             
             {isSecurity && (
                <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-sm font-medium flex items-center">
                    <ShieldCheck size={18} className="mr-2" />
                    Security Gate Terminal Active
                </div>
             )}

             {/* Mobile Role Switcher - HIDDEN IN SSO MODE */}
             {!isSSOMode && (
                <div className="pt-4 border-t border-gray-100">
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Simulate User Role</label>
                    <div className="relative">
                    <UserIcon size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <select 
                        className="w-full rounded-lg border-gray-300 bg-white shadow-sm text-sm py-2 pl-9 pr-4 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={currentUser.id}
                        onChange={(e) => { onUserChange(e.target.value); setIsMobileMenuOpen(false); }}
                    >
                        {allUsers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                    </select>
                    </div>
                </div>
             )}
          </div>
        </div>
      )}
    </header>
  );
};