import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Leaf, Sparkles, Stethoscope, Users } from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import ClinicCard from '../../components/public/ClinicCard';
import SpecialistCard from '../../components/public/SpecialistCard';
import StatsCard from '../../components/common/StatsCard';
import Badge from '../../components/common/Badge';
import SectionHeader from '../../components/common/SectionHeader';
import { CLINICS } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';
import { toDateInputValue } from '../../utils/date';
import { useAuth } from '../../hooks/useAuth';
import PatientDashboardOverview from '../../components/patient/PatientDashboardOverview';
import OnlineChannelingSection from '../../components/public/OnlineChannelingSection';
import ChatWithDoctorSection from '../../components/public/ChatWithDoctorSection';

const PublicHome = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [specialists, setSpecialists] = useState([]);
  const [loadingSpecialists, setLoadingSpecialists] = useState(false);
  const today = toDateInputValue();

  useEffect(() => {
    let isMounted = true;

    const loadSpecialists = async () => {
      try {
        setLoadingSpecialists(true);
        const response = await publicService.getSpecialists(today);
        if (isMounted) {
          setSpecialists(response.data || []);
        }
      } catch (error) {
        console.error('Failed to load public specialists', error);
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
  }, [today]);

  const totalBookedToday = specialists.reduce((sum, specialist) => sum + (specialist.bookedCount || 0), 0);
  const totalOpenSlots = specialists.reduce((sum, specialist) => sum + (specialist.availableSlots || 0), 0);

  const renderHeroSection = () => {
    if (isAuthenticated && user?.role === 'patient') {
      return <PatientDashboardOverview />;
    }

    return (
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/home_hero_bg.jpg" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#faf8f2]/96 via-[#faf8f2]/86 to-[#faf8f2]/55"></div>
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#faf8f2] to-transparent"></div>
        </div>

        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge variant="ayurveda" className="w-fit">
                Authentic Ayurvedic Healing & Wellness
              </Badge>

              <div className="rounded-[2.25rem] border border-white/70 bg-white/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-[#143d22]/10">
                <div className="space-y-5">
                  <h1
                    className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#143d22] leading-[1.08] tracking-tight max-w-4xl"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    <span className="block text-sm uppercase tracking-[0.35em] text-[#c59218] mb-3">
                      Welcome to
                    </span>
                    <span className="block">MUTHUMUNI AYURVEDA</span>
                    <span className="block text-[#c59218] mt-2">SUWA MADURA</span>
                  </h1>
                  <p className="max-w-2xl text-lg sm:text-xl text-slate-600 leading-8 sm:leading-9">
                    Muthumuni Ayurveda Suwa Madura is your calm starting point for authentic Ayurvedic care, specialist
                    consultations, and easy appointment booking. We bring physical channeling, online counseling, and
                    patient care together in one trusted place.
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {['Physical Channeling', 'Online Counseling', 'Clinic Appointments'].map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center rounded-full border border-[#d9cfbb] bg-white/80 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#143d22]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/clinics"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a]"
                  >
                    View Clinics
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/specialists"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#d7ceb9] bg-white px-5 py-3 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218]"
                  >
                    Meet Specialists
                  </Link>
                  <Link
                    to="/book/physical"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c59218] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#c59218]/20 transition hover:bg-[#b08112]"
                  >
                    Book Appointment
                    <CalendarDays className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatsCard
                  title="Clinics"
                  value={`${CLINICS.length}`}
                  icon={Leaf}
                  description="Dedicated clinic pages"
                  color="emerald"
                />
                <StatsCard
                  title="Specialists"
                  value={loadingSpecialists ? '...' : `${specialists.length}`}
                  icon={Stethoscope}
                  description="Active public specialists"
                  color="amber"
                />
                <StatsCard
                  title="Open slots"
                  value={loadingSpecialists ? '...' : `${totalOpenSlots}`}
                  icon={Users}
                  description="Available today"
                  color="blue"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-[2rem] shadow-2xl overflow-hidden border-4 border-white/70">
                <img
                  src="/hero.png"
                  alt="Ayurvedic ingredients"
                  className="w-full h-80 sm:h-[32rem] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/15 via-transparent to-transparent"></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  return (
    <PublicSiteLayout backgroundClassName="bg-[#faf8f2]">
      {renderHeroSection()}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <Sparkles className="w-5 h-5 text-[#c59218]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Separate clinic pages</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              Each clinic gets its own detail page with the treatments it offers and the specialists attached to that
              clinic.
            </p>
          </div>
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <Users className="w-5 h-5 text-[#2e7843]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Specialist booking counts</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              Every specialist card shows how many patients have already booked that day and how many slots are left.
            </p>
          </div>
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <CalendarDays className="w-5 h-5 text-[#c59218]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Direct booking flow</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              The book now buttons jump straight into a prefilled booking page so patients can channel faster.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <SectionHeader eyebrow="Website" title="Quick actions" className="mb-6" />

        <div className="grid gap-5 md:grid-cols-3">
          <Link
            to="/book/physical"
            className="group rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm hover:shadow-xl transition"
          >
            <CalendarDays className="w-6 h-6 text-[#c59218]" />
            <h3 className="mt-4 text-xl font-bold text-[#143d22]">Book Now</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              Reserve a consultation with a specialist in just a few clicks.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#143d22] group-hover:text-[#c59218]">
              Open page
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/about-us"
            className="group rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm hover:shadow-xl transition"
          >
            <Sparkles className="w-6 h-6 text-[#c59218]" />
            <h3 className="mt-4 text-xl font-bold text-[#143d22]">About Us</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              Learn about the clinic story, mission, and the care philosophy behind the brand.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#143d22] group-hover:text-[#c59218]">
              Open page
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/contact-us"
            className="group rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm hover:shadow-xl transition"
          >
            <Users className="w-6 h-6 text-[#2e7843]" />
            <h3 className="mt-4 text-xl font-bold text-[#143d22]">Contact Us</h3>
            <p className="mt-2 text-sm text-slate-600 leading-6">
              Reach the clinic, check opening hours, or send a quick inquiry.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#143d22] group-hover:text-[#c59218]">
              Open page
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <SectionHeader eyebrow="Clinics" title="Featured clinic pages" />
          <Link to="/clinics" className="hidden sm:inline-flex text-sm font-semibold text-[#143d22] hover:text-[#c59218]">
            View all clinics
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {CLINICS.slice(0, 3).map((clinic) => (
            <ClinicCard key={clinic.id} clinic={clinic} onClick={() => navigate(`/clinics/${clinic.id}`)} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <SectionHeader eyebrow="Specialists" title="Today's specialist highlights" />
          <Link
            to="/specialists"
            className="hidden sm:inline-flex text-sm font-semibold text-[#143d22] hover:text-[#c59218]"
          >
            View all specialists
          </Link>
        </div>

        <div className="grid gap-5 xl:grid-cols-3 md:grid-cols-2">
          {loadingSpecialists && specialists.length === 0
            ? Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-96 rounded-3xl border border-dashed border-[#dcd2bf] bg-white animate-pulse"
                />
              ))
            : specialists.slice(0, 3).map((specialist) => (
                <SpecialistCard
                  key={specialist._id}
                  specialist={specialist}
                  compact
                  onView={() => navigate(`/specialists/${specialist._id}`)}
                  onBook={() => navigate(`/book/physical?specialist=${specialist._id}`)}
                />
              ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/book/physical"
            className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a]"
          >
            Book now
            <CalendarDays className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <OnlineChannelingSection />
      
      <ChatWithDoctorSection />

    </PublicSiteLayout>
  );
};

export default PublicHome;
