import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import GoldLogo from '../common/GoldLogo';
import PublicHeader from './PublicHeader';

const PublicSiteLayout = ({ children, backgroundClassName = 'bg-[#faf8f2]' }) => {
  return (
    <div className={`min-h-screen text-slate-800 ${backgroundClassName} flex flex-col`}>
      <PublicHeader />

      <main className="flex-1">{children}</main>

      <footer className="bg-[#143d22] text-white border-t border-[#1f4a2b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_1fr_1fr] gap-8 text-sm sm:text-base">
          <div className="space-y-3">
            <GoldLogo className="w-11 h-11" showText={true} textClass="text-white" />
            <p className="text-slate-300 leading-7">
              MUTHUMUNI AYURVEDA SUWA MADURA blends traditional healing with a calm, modern patient experience.
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-white text-base sm:text-lg">Quick Links</p>
            <div className="space-y-2.5 text-slate-300">
              <div><Link to="/" className="hover:text-[#c59218] transition">Home</Link></div>
              <div><Link to="/clinics" className="hover:text-[#c59218] transition">Clinics</Link></div>
              <div><Link to="/specialists" className="hover:text-[#c59218] transition">Specialists</Link></div>
              <div><Link to="/about-us" className="hover:text-[#c59218] transition">About Us</Link></div>
              <div><Link to="/contact-us" className="hover:text-[#c59218] transition">Contact Us</Link></div>
              <div><Link to="/book/physical" className="hover:text-[#c59218] transition">Book Appointment</Link></div>
            </div>
          </div>

          <div className="space-y-3" id="visit-us">
            <p className="font-semibold text-white text-base sm:text-lg">Contact</p>
            <div className="space-y-2.5 text-slate-300">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-[#c59218] shrink-0 mt-1" />
                <span>+94 77 123 4567</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#c59218] shrink-0 mt-1" />
                <span>No. 123, Ayurveda Road, Colombo 07, Sri Lanka</span>
              </div>
            </div>
          </div>

          <div className="space-y-3" id="hours">
            <p className="font-semibold text-white text-base sm:text-lg">Opening Hours</p>
            <div className="flex items-start gap-2.5 text-slate-300">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#c59218] shrink-0 mt-1" />
              <span>Monday to Sunday, 8:00 AM - 6:00 PM</span>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="tel:+94771234567"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#c59218] transition flex items-center justify-center"
                title="Call us"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href="mailto:info@muthumuniayurveda.lk"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#c59218] transition flex items-center justify-center"
                title="Email us"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="#visit-us"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#c59218] transition flex items-center justify-center"
                title="Visit us"
              >
                <MapPin className="w-4 h-4" />
              </a>
              <a
                href="#hours"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#c59218] transition flex items-center justify-center"
                title="Opening hours"
              >
                <Clock className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicSiteLayout;
