import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import GoldLogo from '../common/GoldLogo';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Clinics', to: '/clinics' },
  { label: 'Specialists', to: '/specialists' },
  { label: 'Physical Channeling', to: '/book/physical' },
  { label: 'Online Counseling', to: '/book/online' },
  { label: 'About Us', to: '/about-us' },
  { label: 'Contact Us', to: '/contact-us' },
];

const navLinkClass = ({ isActive }) =>
  `relative py-1.5 whitespace-nowrap transition-colors hover:text-[#c59218] ${
    isActive ? 'text-[#c59218] font-semibold' : 'text-slate-700'
  }`;

const mobileNavLinkClass = ({ isActive }) =>
  `block py-3 px-4 border-b border-[#f5efe4] text-base transition-colors hover:bg-[#faf8f2] hover:text-[#c59218] ${
    isActive ? 'text-[#c59218] font-semibold bg-[#faf8f2]' : 'text-slate-700'
  }`;

const PublicHeader = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7e1d1] bg-white/95 backdrop-blur shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-6">
        <Link to="/" className="shrink-0" onClick={() => setIsMobileMenuOpen(false)}>
          <GoldLogo className="w-10 h-10 sm:w-11 sm:h-11" showText={true} />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-4 2xl:gap-5 text-sm font-semibold">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-slate-50 border border-transparent hover:border-[#e7e1d1] transition-all whitespace-nowrap"
              >
                <div className="w-8 h-8 rounded-full bg-[#143d22] flex items-center justify-center text-white font-semibold text-sm shrink-0">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                  <span className="text-sm font-semibold text-slate-700">
                    {user?.name?.split(' ')[0] || 'User'}
                  </span>
                  <span className="max-w-[160px] truncate text-xs font-medium text-slate-500">
                    {user?.email}
                  </span>
                </span>
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-[#e7e1d1] py-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  
                  <Link
                    to={user?.role === 'patient' ? '/patient/profile-edit' : '/my-profile'}
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#c59218] transition-colors"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>

                  <Link
                    to={user?.role === 'patient' ? '/' : '/my-profile'}
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#c59218] transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    {user?.role === 'patient' ? 'My Dashboard' : 'Staff Dashboard'}
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left mt-1 border-t border-slate-100 pt-3"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center justify-center whitespace-nowrap shrink-0 px-4 py-2 rounded-lg border border-[#d7ceb9] bg-white text-[#143d22] text-sm font-semibold hover:border-[#c59218] hover:text-[#c59218] transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center whitespace-nowrap shrink-0 px-4 py-2 rounded-lg bg-[#c59218] text-white text-sm font-semibold hover:bg-[#b08112] transition shadow-sm"
              >
                Sign Up
              </Link>
            </>
          )}
          
          {/* Mobile Menu Button */}
          <button 
            className="xl:hidden ml-1 p-2 rounded-md text-slate-600 hover:bg-slate-100 transition"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-0 w-full bg-white shadow-lg border-b border-[#e7e1d1] flex flex-col">
          {NAV_ITEMS.map((item) => (
            <NavLink 
              key={item.to} 
              to={item.to} 
              className={mobileNavLinkClass}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="p-4 sm:hidden flex flex-col gap-3">
            {!isAuthenticated ? (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg border border-[#d7ceb9] bg-white text-[#143d22] text-base font-semibold hover:border-[#c59218] hover:text-[#c59218] transition"
              >
                Login
              </Link>
            ) : (
              <button
                onClick={handleLogout}
                className="w-full text-center px-4 py-2.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-base font-semibold hover:border-rose-300 transition"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;
