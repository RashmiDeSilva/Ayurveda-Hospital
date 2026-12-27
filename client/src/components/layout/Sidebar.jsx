import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  User,
  UserPlus,
  Users,
  Search,
  Calendar,
  FileText,
  Settings,
  ShieldAlert,
  HeartHandshake,
  Stethoscope,
  KeyRound,
  LogOut,
  Leaf
} from 'lucide-react';
import GoldLogo from '../common/GoldLogo';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getNavLinks = () => {
    const baseLinks = [{ name: 'My Profile', path: '/my-profile', icon: User }];

    switch (user?.role) {
      case 'admin':
        return [
          ...baseLinks,
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'User Management', path: '/admin/users', icon: Users },
          { name: 'System Reports', path: '/admin/reports', icon: FileText },
          { name: 'Settings', path: '/admin/settings', icon: Settings },
        ];
      case 'doctor':
        return [
          ...baseLinks,
          { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'All Patients', path: '/receptionist/patients', icon: Users },
          { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
        ];
      case 'therapist':
      case 'nurse':
      case 'intern':
        return [
          ...baseLinks,
          { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'All Patients', path: '/receptionist/patients', icon: Users },
          { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
        ];
      case 'receptionist':
      default:
        return [
          ...baseLinks,
          { name: 'Dashboard', path: '/receptionist/dashboard', icon: LayoutDashboard },
          { name: 'Register Patient', path: '/receptionist/register', icon: UserPlus },
          { name: 'All Patients', path: '/receptionist/patients', icon: Users },
          { name: 'Appointments', path: '/receptionist/appointments', icon: Calendar },
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between min-h-screen shrink-0 border-r border-slate-800 shadow-xl">
      <div>
        <div className="p-4 border-b border-slate-800">
          <GoldLogo
            className="w-9 h-9"
            showText={true}
            textClass="text-[#c59218]"
            titleClass="text-sm tracking-[0.06em]"
            subtitleClass="text-[10px] tracking-[0.2em]"
          />
        </div>

        {/* User Role Badge Info */}
        <div className="mx-4 my-4 p-3 rounded-lg bg-slate-800/60 border border-slate-700/50 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-ayurveda-400">
            {user?.role === 'doctor' ? (
              <Stethoscope className="w-4 h-4" />
            ) : user?.role === 'therapist' || user?.role === 'nurse' ? (
              <HeartHandshake className="w-4 h-4" />
            ) : user?.role === 'admin' ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs text-slate-400 font-medium capitalize">{user?.role} Portal</p>
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="px-3 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Menu Navigation
          </div>
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-ayurveda-600 text-white shadow-md shadow-ayurveda-900/40 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer / Account Actions */}
      <div className="p-3 border-t border-slate-800 space-y-1">
        <NavLink
          to="/change-password"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition ${
              isActive ? 'bg-slate-800 text-white' : ''
            }`
          }
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </NavLink>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/40 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
