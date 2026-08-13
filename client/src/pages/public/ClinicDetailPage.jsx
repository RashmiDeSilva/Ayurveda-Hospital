import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  Flower2,
  GraduationCap,
  HeartPulse,
  Info,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users
} from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/common/StatsCard';
import SectionHeader from '../../components/common/SectionHeader';
import { CLINICS, getClinicById } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';
import { formatDateLabel, toDateInputValue } from '../../utils/date';

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const ClinicDetailPage = () => {
  const { clinicId } = useParams();
  const navigate = useNavigate();
  const clinic = getClinicById(clinicId);
  const [selectedDate, setSelectedDate] = useState(toDateInputValue());
  const [specialists, setSpecialists] = useState([]);
  const [loadingSpecialists, setLoadingSpecialists] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSpecialists = async () => {
      if (!clinic) {
        return;
      }

      try {
        setLoadingSpecialists(true);
        const response = await publicService.getSpecialists(selectedDate);
        if (isMounted) {
          setSpecialists(response.data || []);
        }
      } catch (error) {
        console.error('Failed to load clinic specialists', error);
      } finally {
        if (isMounted) {
          setLoadingSpecialists(false);
        }
      }
    };

    loadSpecialists();

    return () => {
      isMounted = false;
    };
  }, [clinic, selectedDate]);

  if (!clinic) {
    return (
      <PublicSiteLayout backgroundClassName="bg-[#faf8f2]">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <Badge variant="warning">Clinic not found</Badge>
          <h1 className="mt-4 text-3xl font-bold text-[#143d22]">We could not find that clinic.</h1>
          <p className="mt-3 text-slate-600">Please go back to the clinic directory and choose another clinic page.</p>
          <Link
            to="/clinics"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0f311a]"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to clinics
          </Link>
        </section>
      </PublicSiteLayout>
    );
  }

  // Filter specialists matching this clinic name or ID
  const directClinicSpecialists = specialists.filter(
    (s) =>
      s.clinic === clinic.name ||
      s.clinic === clinic.id ||
      String(s.departmentClinic || '').toLowerCase().includes(clinic.name.toLowerCase())
  );

  // If no doctor is directly assigned to this clinic in DB, display all active doctors as fallback
  const displaySpecialists = directClinicSpecialists.length > 0 ? directClinicSpecialists : specialists;
  const isFallbackList = directClinicSpecialists.length === 0 && specialists.length > 0;

  const bookedToday = displaySpecialists.reduce((sum, specialist) => sum + (specialist.bookedCount || 0), 0);
  const treatmentLabel = clinic.treatments.slice(0, 3).join(' / ');

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/clinics" className="hover:text-[#c59218] transition">
              Clinics
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">{clinic.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                {clinic.tagline}
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                {clinic.name}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                {clinic.description}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to={`/book/physical?clinic=${clinic.id}`}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#143d22] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#143d22]/15 transition hover:bg-[#0f311a]"
              >
                Book this clinic
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#doctors-section"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white px-6 py-3.5 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218] shadow-sm"
              >
                <Stethoscope className="w-4 h-4 text-[#c59218]" />
                Meet clinic doctors
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Full Horizontal Image */}
      <section className="w-full relative">
        <img
          src={clinic.heroImage}
          alt={clinic.name}
          className="w-full h-80 sm:h-[450px] object-cover"
        />
      </section>

      {/* 3. Details Section */}
      <section className="relative w-full bg-[#f9f6ef] pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-[2rem] shadow-sm border border-[#ebe2ce] p-6 sm:p-10 flex flex-col lg:flex-row justify-between items-center gap-8">
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#c59218] shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">Specialized Wing</h4>
                   <p className="text-xs text-slate-500 mt-1">{clinic.heroTitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#2e7843] shrink-0">
                  <Flower2 className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">{clinic.treatments.length} Treatments</h4>
                   <p className="text-xs text-slate-500 mt-1">Available therapies</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#2e7843] shrink-0">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">{displaySpecialists.length} Specialists</h4>
                   <p className="text-xs text-slate-500 mt-1">Consulting doctors</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* 3. Clean Light-Themed Unit Guide & Patient Information Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
          <div className="flex items-center gap-2.5 text-[#143d22] font-bold text-sm uppercase tracking-wider border-b border-[#ebe2ce] pb-4 mb-8">
            <Sparkles className="w-5 h-5 text-[#c59218]" />
            <span>Unit Guide & Patient Information</span>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Who Is This For */}
            {clinic.whoIsThisFor && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#143d22] flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-[#2e7843]" />
                  Who Is This Unit For?
                </h4>
                <p className="text-sm sm:text-base text-slate-700 leading-7">{clinic.whoIsThisFor}</p>
              </div>
            )}

            {/* What To Expect */}
            {clinic.whatToExpect && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#143d22] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#c59218]" />
                  What To Expect During Visit
                </h4>
                <div className="text-sm sm:text-base text-slate-700 leading-7 whitespace-pre-line">
                  {clinic.whatToExpect}
                </div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-8 pt-8 mt-8 border-t border-[#ebe2ce]">
            {/* Facility Highlights */}
            {clinic.facilityHighlights && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#143d22] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2e7843]" />
                  Unit Facility Highlights
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {clinic.facilityHighlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#2e7843] shrink-0" />
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preparation Tips */}
            {clinic.preparationTips && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 space-y-2 flex items-start gap-4">
                <Lightbulb className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2">Patient Preparation Tip</h4>
                  <p className="text-sm text-amber-900 leading-7">{clinic.preparationTips}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-4">
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Conditions treated"
            value={clinic.conditions.length}
            icon={HeartPulse}
            description={clinic.conditions.join(', ')}
            color="emerald"
          />
          <StatsCard
            title="Daily bookings"
            value={loadingSpecialists ? '...' : `${bookedToday}`}
            icon={Users}
            description={`Bookings for ${formatDateLabel(selectedDate)}`}
            color="amber"
          />
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current focus</p>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{treatmentLabel}</h3>
              <p className="text-xs text-slate-500 mt-1">Popular treatments offered in this clinic.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* 1. Treatments Section */}
        <div>
          <SectionHeader eyebrow="Treatments" title="Treatments in this clinic" className="mb-5" />

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {clinic.treatments.map((treatment) => (
              <div key={treatment} className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm hover:shadow-md transition">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#f7f3ea] border border-[#e8deca] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-[#2e7843]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#143d22]">{treatment}</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Specialized Ayurvedic therapy offered under {clinic.name}.
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Conditions Treated Section */}
        <div>
          <SectionHeader
            eyebrow="Conditions Treated"
            title="Medical conditions we specialize in"
            titleClassName="text-2xl font-bold text-[#143d22] font-serif"
            className="mb-4"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            {clinic.conditions.map((condition) => (
              <span
                key={condition}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dcd4c3] px-4 py-2 text-sm font-semibold text-[#143d22] shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4 text-[#2e7843]" />
                {condition}
              </span>
            ))}
          </div>
        </div>

        {/* 3. Doctors & Specialists Section (With Date Selector placed directly inside header) */}
        <div id="doctors-section" className="pt-8 border-t border-[#ebe2ce] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Our Medical Team"
              title={`Doctors & Specialists under ${clinic.name}`}
              description="Consult directly with qualified Ayurvedic physicians, consultants, and specialists serving this unit."
              className="max-w-2xl"
            />

            {/* Selected Date Picker integrated directly into Our Medical Team section */}
            <div className="bg-white rounded-2xl border border-[#ebe2ce] p-4 shadow-sm shrink-0 flex items-center gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Selected Date</p>
                <p className="text-sm font-bold text-[#143d22] mt-0.5">{formatDateLabel(selectedDate)}</p>
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#143d22] focus:outline-none focus:ring-2 focus:ring-[#c59218]"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 italic bg-[#faf8f2] px-4 py-2.5 rounded-xl border border-[#ede6d5] w-fit">
            Use the date selector above to check how many patients are already booked with the specialists in this clinic for that day.
          </p>

          {isFallbackList && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-center gap-3 text-xs text-amber-800">
              <Info className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                Showing active consulting doctors across Muthumuni Ayurveda available for channeling with this unit.
              </span>
            </div>
          )}

          {/* Single Authoritative Grid of Doctor Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displaySpecialists.map((specialist) => {
              const avatarLabel = getInitials(specialist.name);
              const bookedCount = specialist.bookedCount ?? 0;
              const maxDailySlots = specialist.maxDailySlots ?? specialist.patientsPerDayLimit ?? 20;

              return (
                <div
                  key={specialist._id}
                  className="bg-white rounded-3xl border border-[#ebe2ce] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col p-6 space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#143d22] to-[#2e7843] text-white font-bold text-lg flex items-center justify-center shadow-md">
                      {specialist.profileImage ? (
                        <img
                          src={specialist.profileImage}
                          alt={specialist.name}
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : (
                        avatarLabel || <Stethoscope className="w-6 h-6 text-[#d6c28d]" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-[#143d22] truncate">{specialist.name}</h3>
                      <p className="text-xs font-semibold text-[#c59218] uppercase tracking-wider mt-0.5">
                        {specialist.specialization || clinic.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#2e7843]" />
                        <span className="truncate">{specialist.clinic || clinic.name}</span>
                      </p>
                    </div>
                  </div>

                  {specialist.bio && (
                    <p className="text-xs text-slate-600 leading-5 line-clamp-3 bg-[#faf8f2] p-3 rounded-2xl border border-[#ede6d5]">
                      {specialist.bio}
                    </p>
                  )}

                  <div className="space-y-2 text-xs text-slate-700">
                    {specialist.education && (
                      <p className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-[#c59218] shrink-0" />
                        <span className="truncate font-medium">{specialist.education}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <Clock3 className="w-4 h-4 text-[#2e7843] shrink-0" />
                      <span>Hours: {specialist.consultationHours || 'Daily By Appointment'}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-[#2e7843] shrink-0" />
                      <span>Experience: {specialist.experienceYears || 5}+ years</span>
                    </p>
                    {specialist.consultationFee !== undefined && (
                      <p className="flex items-center gap-2 font-bold text-[#143d22]">
                        <span>Consultation Fee:</span>
                        <span className="text-[#c59218]">LKR {Number(specialist.consultationFee).toFixed(2)}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-500 font-medium">
                      Bookings today: <strong className="text-[#143d22]">{bookedCount}/{maxDailySlots}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/specialists/${specialist._id}?date=${selectedDate}`)}
                      className="w-full rounded-xl border border-[#d7ceb9] bg-white py-2.5 text-xs font-semibold text-[#143d22] hover:border-[#c59218] transition text-center"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/book/physical?specialist=${specialist._id}&clinic=${clinic.id}&date=${selectedDate}`)}
                      className="w-full rounded-xl bg-[#143d22] py-2.5 text-xs font-semibold text-white hover:bg-[#0f311a] transition text-center shadow-md shadow-[#143d22]/10"
                    >
                      Book Doctor
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {!loadingSpecialists && displaySpecialists.length === 0 && (
            <div className="rounded-3xl border border-dashed border-[#d7ceb9] bg-white p-8 text-center space-y-3">
              <Stethoscope className="w-10 h-10 mx-auto text-[#c59218]" />
              <h3 className="text-base font-bold text-[#143d22]">No doctors currently listed for this unit</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                You can still book an online channeling appointment and our receptionist team will assign the available specialist.
              </p>
              <Link
                to={`/book/physical?clinic=${clinic.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0f311a]"
              >
                Book Appointment
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default ClinicDetailPage;
