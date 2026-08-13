import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Video, ArrowRight, ShieldCheck, Globe, Clock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const OnlineChannelingSection = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleBookClick = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate('/book/online');
    } else {
      navigate('/login', { state: { returnUrl: '/book/online' } });
    }
  };

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="rounded-[2.5rem] bg-gradient-to-r from-[#143d22] to-[#1f4d2d] overflow-hidden relative shadow-2xl">
        <div className="absolute inset-0 bg-[url('/hero.png')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        <div className="absolute right-0 bottom-0 w-64 h-64 bg-[#c59218] rounded-full blur-[120px] opacity-20 translate-x-1/3 translate-y-1/3"></div>
        
        <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-6 text-white text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm font-semibold tracking-wide">
              <Video className="w-4 h-4 text-[#d6c28d]" />
              <span className="text-[#d6c28d]">Virtual Consultations</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight font-serif">
              Online Channeling <br/>
              <span className="text-[#c59218]">from anywhere in the world.</span>
            </h2>
            
            <p className="text-lg text-white/80 max-w-xl mx-auto lg:mx-0 leading-8">
              Connect with our experienced Ayurvedic specialists through secure video and audio calls. Receive authentic guidance and wellness plans without leaving your home.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={handleBookClick}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c59218] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#c59218]/20 transition hover:bg-[#b08112]"
              >
                Book Online Session
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full max-w-md">
            <div className="grid gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#c59218]/20 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-[#c59218]" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Global Access</h3>
                  <p className="text-white/70 text-sm mt-1">Consult with our doctors no matter where you are located globally.</p>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#c59218]/20 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#c59218]" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Flexible Scheduling</h3>
                  <p className="text-white/70 text-sm mt-1">Book a time slot that fits seamlessly into your daily routine.</p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#c59218]/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#c59218]" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Secure & Confidential</h3>
                  <p className="text-white/70 text-sm mt-1">Your health data and consultation sessions are 100% private.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OnlineChannelingSection;