import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const ClinicCard = ({ clinic, onClick }) => {
  const Icon = clinic.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left group bg-white rounded-3xl border border-[#ebe4d4] shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col"
    >
      <div className="h-44 relative overflow-hidden bg-[#143d22]">
        {clinic.heroImage ? (
          <img
            src={clinic.heroImage}
            alt={clinic.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${clinic.gradient}`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/80 via-transparent to-black/20" />
        <div className="absolute right-4 top-4 w-11 h-11 rounded-2xl bg-white/85 backdrop-blur flex items-center justify-center shadow-lg border border-white/40">
          <Icon className="w-5 h-5 text-[#143d22]" />
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-lg font-bold text-[#143d22]">{clinic.name}</h3>
            <p className="text-xs uppercase tracking-[0.2em] text-[#c59218] font-semibold mt-1">
              {clinic.tagline}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-6">{clinic.description}</p>

        <div className="mt-4 space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Treatments</p>
          <div className="flex flex-wrap gap-2">
            {clinic.treatments.slice(0, 4).map((treatment) => (
              <span
                key={treatment}
                className="inline-flex items-center gap-1 rounded-full bg-[#f7f3ea] px-3 py-1 text-xs font-medium text-slate-700"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2e7843]" />
                {treatment}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#143d22] group-hover:text-[#c59218] transition">
          <span>View clinic</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </button>
  );
};

export default ClinicCard;
