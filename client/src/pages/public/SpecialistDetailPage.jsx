import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CalendarDays, ChevronLeft, HeartPulse, Languages, MapPin, Stethoscope, Users } from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/common/StatsCard';
import { CLINICS } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';
import { formatDateLabel, toDateInputValue } from '../../utils/date';

const SpecialistDetailPage = () => {
  const { specialistId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialDate = searchParams.get('date') || toDateInputValue();
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [specialist, setSpecialist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadSpecialist = async () => {
      if (!specialistId) {
        return;
      }

      try {
        setLoading(true);
        const response = await publicService.getSpecialistById(specialistId, selectedDate);
        if (isMounted) {
          setSpecialist(response.data || null);
        }
      } catch (error) {
        console.error('Failed to load specialist profile', error);
        if (isMounted) {
          setSpecialist(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSpecialist();

    return () => {
      isMounted = false;
    };
  }, [specialistId, selectedDate]);

  const clinic = CLINICS.find((item) => item.name === specialist?.clinic);

  if (!loading && !specialist) {
    return (
      <PublicSiteLayout backgroundClassName="bg-[#faf8f2]">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <Badge variant="warning">Specialist not found</Badge>
          <h1 className="mt-4 text-3xl font-bold text-[#143d22]">We could not load that specialist profile.</h1>
          <p className="mt-3 text-slate-600">Please go back to the specialist directory and choose another profile.</p>
          <Link
            to="/specialists"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0f311a]"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to specialists
          </Link>
        </section>
      </PublicSiteLayout>
    );
  }

  const availableSlots = specialist?.availableSlots ?? 0;

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,61,34,0.08),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(197,146,24,0.12),transparent_28%)] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="flex items-center gap-3 text-sm text-slate-500 mb-5">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/specialists" className="hover:text-[#c59218] transition">
              Specialists
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">{specialist?.name || 'Profile'}</span>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <Badge variant="ayurveda" className="w-fit">
                {specialist?.specialization || 'Ayurvedic Specialist'}
              </Badge>

              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-[#f7f3ea] to-[#e7f0e2] border border-[#e6dcc7] shadow-inner flex items-center justify-center text-3xl font-bold text-[#143d22]">
                  {(specialist?.name || '')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')
                    .toUpperCase()}
                </div>

                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-5xl font-bold text-[#143d22] font-serif leading-tight">
                    {specialist?.name}
                  </h1>
                  <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-8">
                    {specialist?.bio}
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 border border-[#e4dac6]">
                      <MapPin className="w-4 h-4 text-[#2e7843]" />
                      {specialist?.clinic}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 border border-[#e4dac6]">
                      <Stethoscope className="w-4 h-4 text-[#2e7843]" />
                      {specialist?.experienceYears || 0}+ years experience
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 border border-[#e4dac6]">
                      <CalendarDays className="w-4 h-4 text-[#c59218]" />
                      {specialist?.consultationHours}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/book/physical?specialist=${specialist?.id || specialist?._id}&date=${selectedDate}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a]"
                >
                  Book now
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {clinic && (
                  <Link
                    to={`/clinics/${clinic.id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#d7ceb9] bg-white px-5 py-3 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218]"
                  >
                    View clinic
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-2xl p-6 sticky top-24">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected date</p>
                    <h2 className="mt-2 text-2xl font-bold text-[#143d22]">{formatDateLabel(selectedDate)}</h2>
                  </div>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div className="mt-5 rounded-2xl bg-[#143d22] text-white p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#d6c28d]">Today&apos;s summary</p>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="rounded-2xl bg-white/10 p-4">
                      <p className="text-xs text-slate-300">Booked</p>
                      <p className="mt-2 text-2xl font-bold">{specialist?.bookedCount ?? 0}</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 p-4">
                      <p className="text-xs text-slate-300">Available</p>
                      <p className="mt-2 text-2xl font-bold">{availableSlots}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl bg-[#faf8f2] border border-[#ebe2ce] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Education</p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600">
                      {(specialist?.education || []).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <BookOpen className="w-4 h-4 text-[#2e7843] mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#faf8f2] border border-[#ebe2ce] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Languages</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(specialist?.languages || []).map((language) => (
                        <span
                          key={language}
                          className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 border border-[#e6dcc7]"
                        >
                          <Languages className="w-3.5 h-3.5 mr-1.5 text-[#c59218]" />
                          {language}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/book/physical?specialist=${specialist?._id}&date=${selectedDate}`)}
                  className="mt-6 w-full rounded-xl bg-[#c59218] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#c59218]/20 transition hover:bg-[#b08112]"
                >
                  Book now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid gap-4 md:grid-cols-4">
          <StatsCard
            title="Bookings today"
            value={specialist?.bookedCount ?? 0}
            icon={Users}
            description={`For ${formatDateLabel(selectedDate)}`}
            color="emerald"
          />
          <StatsCard
            title="Available slots"
            value={availableSlots}
            icon={CalendarDays}
            description="Open times remaining"
            color="amber"
          />
          <StatsCard
            title="Experience"
            value={`${specialist?.experienceYears || 0}+`}
            icon={Award}
            description="Years of clinical practice"
            color="blue"
          />
          <StatsCard
            title="Clinic"
            value={clinic?.name ? clinic.name.split(' ')[0] : 'Clinic'}
            icon={HeartPulse}
            description="Related clinic page available"
            color="purple"
          />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.25em] text-[#c59218] font-semibold">Profile</p>
              <h2 className="mt-2 text-3xl font-bold text-[#143d22] font-serif">About this specialist</h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-7">{specialist?.bio}</p>
            </div>

            {clinic && (
              <div className="rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm">
                <p className="text-xs uppercase tracking-[0.25em] text-[#c59218] font-semibold">Clinic link</p>
                <h3 className="mt-2 text-2xl font-bold text-[#143d22]">{clinic.name}</h3>
                <p className="mt-3 text-sm text-slate-600 leading-7">{clinic.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {clinic.treatments.map((treatment) => (
                    <span
                      key={treatment}
                      className="inline-flex items-center rounded-full bg-[#f7f3ea] px-3 py-1.5 text-sm font-medium text-slate-700"
                    >
                      {treatment}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-3xl bg-[#143d22] text-white p-6 shadow-xl sticky top-24">
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6c28d]">Need to book now?</p>
              <h3 className="mt-2 text-2xl font-bold leading-tight">Reserve a slot with {specialist?.name}</h3>
              <p className="mt-3 text-sm text-slate-300 leading-6">
                Use the booking button below to open the appointment form with this specialist already selected.
              </p>
              <button
                type="button"
                onClick={() => navigate(`/book/physical?specialist=${specialist?._id}&date=${selectedDate}`)}
                className="mt-5 w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#143d22] transition hover:bg-[#f5efe4]"
              >
                Book now
              </button>
              {clinic && (
                <Link
                  to={`/clinics/${clinic.id}`}
                  className="mt-3 block text-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Visit clinic page
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default SpecialistDetailPage;
