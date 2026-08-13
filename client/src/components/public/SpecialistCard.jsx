import React from 'react';
import { ArrowRight, CalendarDays, Clock3, GraduationCap, MapPin, Sparkles, Users } from 'lucide-react';
import Badge from '../common/Badge';

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const SpecialistCard = ({ specialist, onView, onBook, compact = false }) => {
  const bookedCount = specialist.bookedCount ?? 0;
  const maxDailySlots = specialist.maxDailySlots ?? specialist.patientsPerDayLimit ?? 20;
  const availableSlots = specialist.availableSlots ?? Math.max(maxDailySlots - bookedCount, 0);
  const showLongBio = !compact && specialist.bio;
  const avatarLabel = getInitials(specialist.name);

  return (
    <div className="bg-white rounded-3xl border border-[#ebe4d4] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
      <div className="p-5 pb-4 flex items-start gap-4">
        <div className="w-20 h-20 min-w-[5rem] rounded-2xl bg-gradient-to-br from-[#f7f3ea] to-[#e8f1e4] border border-[#e6dec9] flex items-center justify-center text-[#143d22] font-bold text-lg shadow-inner">
          {avatarLabel || <Sparkles className="w-6 h-6 text-[#c59218]" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#143d22] leading-tight truncate">{specialist.name}</h3>
              <p className="text-sm text-[#c59218] font-semibold mt-1">{specialist.specialization || 'Ayurvedic Specialist'}</p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#2e7843]" />
                <span className="truncate">{specialist.clinic || 'MUTHUMUNI AYURVEDA SUWA MADURA'}</span>
              </p>
            </div>

            <Badge variant="ayurveda" className="shrink-0">
              {bookedCount} booked today
            </Badge>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 space-y-4 flex-1 flex flex-col">
        {showLongBio && <p className="text-sm text-slate-600 leading-6">{specialist.bio}</p>}

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-[#faf8f2] border border-[#efe7d6] p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <Users className="w-3.5 h-3.5 text-[#2e7843]" />
              <span>Daily bookings</span>
            </div>
            <p className="mt-2 text-base font-bold text-[#143d22]">
              {bookedCount}/{maxDailySlots}
            </p>
          </div>

          <div className="rounded-2xl bg-[#faf8f2] border border-[#efe7d6] p-3">
            <div className="flex items-center gap-2 text-slate-500">
              <Clock3 className="w-3.5 h-3.5 text-[#2e7843]" />
              <span>Available slots</span>
            </div>
            <p className="mt-2 text-base font-bold text-[#143d22]">{availableSlots}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f3ea] px-3 py-1">
            <GraduationCap className="w-3.5 h-3.5 text-[#c59218]" />
            {specialist.experienceYears || 0}+ years
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f3ea] px-3 py-1">
            <CalendarDays className="w-3.5 h-3.5 text-[#c59218]" />
            {specialist.consultationHours || 'By appointment'}
          </span>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onView}
            className="rounded-xl border border-[#d8d0bf] px-4 py-2.5 text-sm font-semibold text-[#143d22] hover:border-[#c59218] hover:text-[#c59218] transition"
          >
            View profile
          </button>
          <button
            type="button"
            onClick={onBook}
            className="rounded-xl bg-[#143d22] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0f311a] transition shadow-sm"
          >
            Book now
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpecialistCard;
