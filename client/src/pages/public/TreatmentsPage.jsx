import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CheckCircle2, Flower2, Heart, ShieldCheck, Sparkles, Sun, User, Users } from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/common/StatsCard';
import SectionHeader from '../../components/common/SectionHeader';

const TREATMENTS = [
  {
    id: 'panchakarma',
    name: 'Panchakarma Therapy',
    clinic: 'Panchakarma Unit',
    description: 'A cleansing and rejuvenation program designed to help the body release accumulated toxins and regain balance.',
    benefits: ['Detox support', 'Digestion reset', 'Stress relief'],
    duration: '7 to 21 days',
    icon: Flower2
  },
  {
    id: 'sandhi',
    name: 'Joint Care Treatments',
    clinic: 'Sandhi Roga Clinic',
    description: 'Therapies that focus on stiffness, arthritis, and body mobility using oil-based and heat-based support.',
    benefits: ['Mobility support', 'Pain reduction', 'Joint flexibility'],
    duration: 'By assessment',
    icon: Activity
  },
  {
    id: 'twak',
    name: 'Skin Care Treatments',
    clinic: 'Twak Roga Clinic',
    description: 'Skin-focused treatment plans for acne, eczema, allergies, and recurring irritation with herbal guidance.',
    benefits: ['Cooling care', 'Skin recovery', 'Lifestyle support'],
    duration: 'Weekly review',
    icon: Sparkles
  },
  {
    id: 'prameha',
    name: 'Metabolic Care',
    clinic: 'Prameha Clinic',
    description: 'Balanced treatment support for diabetes, urinary concerns, and general metabolic wellbeing.',
    benefits: ['Daily balance', 'Diet guidance', 'Monitoring support'],
    duration: 'Ongoing care',
    icon: ShieldCheck
  },
  {
    id: 'pain',
    name: 'Pain Management',
    clinic: 'Pain Management Clinic',
    description: 'A comfort-focused plan for chronic pain, muscle tension, and sports injuries.',
    benefits: ['Pain relief', 'Muscle recovery', 'Relaxation'],
    duration: 'As recommended',
    icon: Heart
  },
  {
    id: 'wellness',
    name: 'Wellness Support',
    clinic: 'Wellness Clinic',
    description: 'Preventive care and lifestyle balancing for patients who want to improve energy, sleep, and daily health.',
    benefits: ['Preventive care', 'Routine support', 'Long-term balance'],
    duration: 'Flexible follow-up',
    icon: Sun
  }
];

const TreatmentsPage = () => {
  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,146,24,0.12),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(20,61,34,0.08),transparent_26%)] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <Badge variant="ayurveda" className="w-fit">
                Ayurveda treatment guide
              </Badge>
              <h1 className="text-4xl sm:text-5xl font-bold text-[#143d22] font-serif leading-tight">
                Treatments
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-8">
                Explore the core Ayurvedic treatments used across our clinics. Each one is designed to support a
                specific type of care, from detox and skin support to pain relief and long-term wellness.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/clinics"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a]"
                >
                  View clinics
                </Link>
                <Link
                  to="/book/physical"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#d7ceb9] bg-white px-5 py-3 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218]"
                >
                  Book now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-2xl p-6">
                <img
                  src="/hero.png"
                  alt="Ayurvedic treatment ingredients"
                  className="w-full h-64 object-cover rounded-[1.5rem] border border-[#ede4d1]"
                />
                <div className="grid grid-cols-3 gap-4 mt-5">
                  <div className="rounded-2xl bg-[#faf8f2] border border-[#ebe2ce] p-4 text-center">
                    <Flower2 className="w-5 h-5 mx-auto text-[#2e7843]" />
                    <p className="mt-3 text-sm font-semibold text-[#143d22]">Detox</p>
                  </div>
                  <div className="rounded-2xl bg-[#faf8f2] border border-[#ebe2ce] p-4 text-center">
                    <Sparkles className="w-5 h-5 mx-auto text-[#c59218]" />
                    <p className="mt-3 text-sm font-semibold text-[#143d22]">Skin care</p>
                  </div>
                  <div className="rounded-2xl bg-[#faf8f2] border border-[#ebe2ce] p-4 text-center">
                    <Users className="w-5 h-5 mx-auto text-[#2e7843]" />
                    <p className="mt-3 text-sm font-semibold text-[#143d22]">Wellness</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard title="Treatment groups" value={TREATMENTS.length} icon={Flower2} description="Core treatment categories" color="emerald" />
          <StatsCard title="Clinic support" value="9" icon={Users} description="Supported clinic units" color="amber" />
          <StatsCard title="Booking ready" value="Yes" icon={CheckCircle2} description="Can be booked online" color="blue" />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
        <SectionHeader eyebrow="Treatment list" title="Main treatments we offer" className="mb-6" />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {TREATMENTS.map((treatment) => {
            const Icon = treatment.icon;
            return (
              <div
                key={treatment.id}
                className="rounded-3xl bg-white border border-[#ebe2ce] shadow-sm hover:shadow-xl transition overflow-hidden"
              >
                <div className="h-28 bg-gradient-to-br from-[#f7f2e6] via-[#eef5df] to-[#dde7c4] flex items-center justify-between px-6">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#c59218] font-semibold">
                      {treatment.clinic}
                    </p>
                    <h3 className="text-xl font-bold text-[#143d22]">{treatment.name}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white/80 border border-white/80 flex items-center justify-center shadow-sm">
                    <Icon className="w-6 h-6 text-[#143d22]" />
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <p className="text-sm text-slate-600 leading-6">{treatment.description}</p>
                  <div className="space-y-3">
                    {treatment.benefits.map((benefit) => (
                      <div key={benefit} className="flex items-center gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#2e7843]" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Duration</span>
                    <span className="text-sm font-semibold text-[#143d22]">{treatment.duration}</span>
                  </div>

                  <Link
                    to="/specialists"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#143d22] hover:text-[#c59218] transition"
                  >
                    Find a specialist
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default TreatmentsPage;
