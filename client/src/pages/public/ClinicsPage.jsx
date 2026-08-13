import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Flower2, Sparkles, Stethoscope } from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import ClinicCard from '../../components/public/ClinicCard';
import Badge from '../../components/common/Badge';
import { CLINICS } from '../../data/publicCatalog';

const ClinicsPage = () => {
  const navigate = useNavigate();

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/clinics_header.png" alt="Ayurvedic Clinic" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">Clinics</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                Dedicated clinic pages
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                Our Clinics
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                Browse each clinic on its own page, see the treatments it offers, and jump straight into the specialist
                team that works there.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/specialists"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#143d22] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#143d22]/15 transition hover:bg-[#0f311a]"
              >
                Meet Specialists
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

      {/* 2. Details Section (No Image) */}
      <section className="relative w-full bg-[#f9f6ef] pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-[2rem] shadow-sm border border-[#ebe2ce] p-6 sm:p-10">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#2e7843] shrink-0">
                  <Flower2 className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">Detox therapies</h4>
                   <p className="text-xs text-slate-500 mt-1">Specialized panchakarma</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#c59218] shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">Skin and wellness</h4>
                   <p className="text-xs text-slate-500 mt-1">Holistic inner health</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#2e7843] shrink-0">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-base font-bold text-[#143d22]">Specialist support</h4>
                   <p className="text-xs text-slate-500 mt-1">Expert consultations</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {CLINICS.map((clinic) => (
            <ClinicCard key={clinic.id} clinic={clinic} onClick={() => navigate(`/clinics/${clinic.id}`)} />
          ))}
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default ClinicsPage;
