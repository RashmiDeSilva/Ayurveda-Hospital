import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Search, Sparkles, Stethoscope, Users } from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import SpecialistCard from '../../components/public/SpecialistCard';
import StatsCard from '../../components/common/StatsCard';
import Badge from '../../components/common/Badge';
import SectionHeader from '../../components/common/SectionHeader';
import { publicService } from '../../services/publicService';
import { formatDateLabel, toDateInputValue } from '../../utils/date';

const SpecialistsPage = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(toDateInputValue());
  const [searchTerm, setSearchTerm] = useState('');
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadSpecialists = async () => {
      try {
        setLoading(true);
        const response = await publicService.getSpecialists(selectedDate);
        if (isMounted) {
          setSpecialists(response.data || []);
        }
      } catch (error) {
        console.error('Failed to load specialists', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSpecialists();

    return () => {
      isMounted = false;
    };
  }, [selectedDate]);

  const filteredSpecialists = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return specialists;
    }

    return specialists.filter((specialist) => {
      const searchable = [specialist.name, specialist.specialization, specialist.clinic, specialist.bio]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [searchTerm, specialists]);

  const bookedTotal = filteredSpecialists.reduce((sum, specialist) => sum + (specialist.bookedCount || 0), 0);
  const availableTotal = filteredSpecialists.reduce((sum, specialist) => sum + (specialist.availableSlots || 0), 0);

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/specialists_header.png" alt="Ayurvedic Specialists" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">Specialists</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                Public specialist directory
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                Our Ayurvedic Specialists
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                See every specialist in one place, explore their expertise, and open a full profile to 
                find the right match for your health journey.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/clinics"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#143d22] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#143d22]/15 transition hover:bg-[#0f311a]"
              >
                Browse clinics
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/book/physical"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white px-6 py-3.5 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218] shadow-sm"
              >
                Consultations
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Specialists"
            value={loading ? '...' : `${specialists.length}`}
            icon={Users}
            description="Active doctors in the directory"
            color="emerald"
          />
          <StatsCard
            title="Booked today"
            value={loading ? '...' : `${bookedTotal}`}
            icon={CalendarDays}
            description={`As of ${formatDateLabel(selectedDate)}`}
            color="amber"
          />
          <StatsCard
            title="Search results"
            value={loading ? '...' : `${filteredSpecialists.length}`}
            icon={Search}
            description="Matches for your current search"
            color="blue"
          />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between mb-6">
          <SectionHeader eyebrow="Directory" title="Choose a specialist" />

          <div className="w-full sm:max-w-md">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by specialist, clinic, or treatment..."
              className="w-full rounded-2xl border border-[#d8ceb7] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
            />
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-3 md:grid-cols-2">
          {loading && specialists.length === 0
            ? Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-96 rounded-3xl border border-dashed border-[#dcd2bf] bg-white animate-pulse"
                />
              ))
            : filteredSpecialists.map((specialist) => (
                <SpecialistCard
                  key={specialist._id}
                  specialist={specialist}
                  onView={() => navigate(`/specialists/${specialist._id}?date=${selectedDate}`)}
                  onBook={() => navigate(`/book/physical?specialist=${specialist._id}&date=${selectedDate}`)}
                />
              ))}
        </div>

        <div className="mt-8 rounded-3xl border border-[#ebe2ce] bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <SectionHeader
            eyebrow="Ready to book?"
            title="Pick a specialist and reserve your time now."
            titleAs="h3"
          />
          <Link
            to="/book/physical"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143d22] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a]"
          >
            Book now
            <CalendarDays className="w-4 h-4" />
          </Link>
        </div>

        {!loading && filteredSpecialists.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-[#d8ceb7] bg-white p-8 text-center text-slate-600">
            No specialists matched your search. Try a different name or clinic.
          </div>
        )}
      </section>
    </PublicSiteLayout>
  );
};

export default SpecialistsPage;
