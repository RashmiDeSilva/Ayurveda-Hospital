import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { User, Bell } from 'lucide-react';

const Header = () => {
  const { user } = useAuth();

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'doctor':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'receptionist':
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-4">
        <span className="text-lg font-bold text-slate-800 tracking-tight">
          MUTHUMUNI AYURVEDA SUWA MADURA Patient Management System
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Date Display */}
        <div className="hidden md:block text-xs text-slate-500 font-medium">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}
        </div>

        <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

        {/* User Info */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-ayurveda-100 text-ayurveda-700 flex items-center justify-center font-bold text-sm border border-ayurveda-200">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-slate-800 leading-none">{user?.name}</p>
            <span
              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mt-1 capitalize ${getRoleColor(
                user?.role
              )}`}
            >
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
