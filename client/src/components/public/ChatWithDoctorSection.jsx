import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, HeartPulse, Stethoscope, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const ChatWithDoctorSection = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleChatClick = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      toast.success('Chat interface is coming soon!', { icon: '💬' });
    } else {
      navigate('/login', { state: { returnUrl: '/' } });
    }
  };

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-[2.5rem] bg-white border border-[#ebe2ce] shadow-xl overflow-hidden relative">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#f5efe4] rounded-full blur-[100px] opacity-60 translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        
        <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row-reverse gap-12 items-center">
          
          <div className="flex-1 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-sm font-semibold tracking-wide">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">Direct Chat Support</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[#143d22] font-serif">
              Chat directly with <br/>
              <span className="text-[#c59218]">our Ayurvedic Doctors.</span>
            </h2>
            
            <p className="text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-8">
              Have a quick question about a remedy or need follow-up advice? Use our secure chat platform to connect instantly with your doctor for peace of mind.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button 
                onClick={handleChatClick}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143d22] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/20 transition hover:bg-[#0f311a]"
              >
                Start Chat Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full max-w-md relative">
            {/* Abstract UI representation of chat */}
            <div className="relative rounded-2xl bg-white border border-[#ebe2ce] shadow-lg p-6 space-y-6">
              
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[#143d22] flex items-center justify-center shrink-0 text-white">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div className="bg-[#f5efe4] rounded-2xl rounded-tl-none p-4 text-sm text-slate-700">
                  Hello! How can I help you with your Ayurvedic treatment today?
                </div>
              </div>

              <div className="flex gap-4 flex-row-reverse">
                <div className="w-10 h-10 rounded-full bg-[#c59218] flex items-center justify-center shrink-0 text-white">
                  <span className="font-semibold text-sm">You</span>
                </div>
                <div className="bg-[#143d22] rounded-2xl rounded-tr-none p-4 text-sm text-white">
                  I have a question about the herbal decoction timing.
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[#143d22] flex items-center justify-center shrink-0 text-white">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div className="bg-[#f5efe4] rounded-2xl rounded-tl-none p-4 text-sm text-slate-700">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white rounded-2xl border border-[#ebe2ce] shadow-xl p-4 flex flex-col items-center justify-center gap-2 rotate-12">
                <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center">
                  <HeartPulse className="w-6 h-6 text-emerald-500" />
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Secure</p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChatWithDoctorSection;