import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Flower2,
  Heart,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users
} from 'lucide-react';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import StatsCard from '../../components/common/StatsCard';
import SectionHeader from '../../components/common/SectionHeader';
import { CLINICS } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';

const VALUES = [
  {
    title: 'Classical Healing Wisdom',
    description: 'Our treatments are deeply rooted in classical Ayurvedic texts, Nadi Pariksha pulse diagnosis, and authentic herbal preparations.',
    icon: Leaf,
    badge: 'Ancient Lineage'
  },
  {
    title: 'Patient-First Experience',
    description: 'Every treatment journey is designed to be tranquil, transparent, and personalized for long-term physical and mental vitality.',
    icon: Heart,
    badge: 'Holistic Care'
  },
  {
    title: 'Confident Digital Booking',
    description: 'Patients can seamlessly explore specialized clinic wings, view doctor availability, and reserve appointments with ease.',
    icon: ShieldCheck,
    badge: 'Modern Convenience'
  }
];

const TREATMENT_HIGHLIGHTS = [
  {
    title: 'Panchakarma Detox Wing',
    clinic: 'Panchakarma Unit',
    description: 'Classical 5-step detoxification and rejuvenation routines for cellular reset and toxin elimination.',
    image: '/clinics/panchakarma.png',
    icon: Flower2,
    tag: 'Detox & Rejuvenation'
  },
  {
    title: 'Sandhi Joint & Mobility Care',
    clinic: 'Sandhi Roga Clinic',
    description: 'Specialized Kati & Janu Vasti warm oil therapies for joint stiffness, arthritis, and back pain relief.',
    image: '/clinics/sandhi.png',
    icon: Activity,
    tag: 'Pain & Mobility'
  },
  {
    title: 'Twak Skin Health Sanctuary',
    clinic: 'Twak Roga Clinic',
    description: 'Cooling herbal pastes (Lepa) and Rakta-purifying decoctions for eczema, acne, and skin radiance.',
    image: '/clinics/twak.png',
    icon: Sparkles,
    tag: 'Skin & Allergies'
  },
  {
    title: 'Preventive Wellness Care',
    clinic: 'Wellness Clinic',
    description: 'Lifestyle coaching, Prakriti analysis, and Rasayana herbal adaptogens for sleep, energy, and immunity.',
    image: '/clinics/wellness.png',
    icon: Heart,
    tag: 'Daily Balance'
  }
];

const AboutUsPage = () => {
  const [specialists, setSpecialists] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const loadSpecialists = async () => {
      try {
        const response = await publicService.getSpecialists();
        if (isMounted) {
          setSpecialists(response.data || []);
        }
      } catch (error) {
        console.error('Failed to load specialists for about page', error);
      }
    };

    loadSpecialists();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/about_header.png" alt="Ancient Ayurvedic Texts" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Standard Breadcrumb Trail Bar */}
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">About Us</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                About our clinic
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                About Us
              </h1>
              <h2 className="text-xl sm:text-2xl font-bold text-[#c59218] font-serif">
                Rooted in Ancient Wisdom, Dedicated to Rejuvenation
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                Muthumuni Ayurveda Suwa Madura brings together classical Sri Lankan & Indian Ayurvedic heritage,
                experienced specialist physicians, and a patient-friendly digital platform designed for your peace of mind.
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


      {/* 3. Seamless Full Horizontal Stats & Intro Section (NO spaces) */}
      <section className="w-full bg-[#143d22] text-white pb-12 pt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#d6c28d] mb-4">
                <Leaf className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Clinic Wings</h4>
              <p className="text-sm text-white/80">{CLINICS.length} Dedicated specialty treatment wings</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#d6c28d] mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Specialists</h4>
              <p className="text-sm text-white/80">{specialists.length || '8+'} Consulting Ayurvedic physicians</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#d6c28d] mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Care Philosophy</h4>
              <p className="text-sm text-white/80">Patient-First, tranquil, transparent, and guided</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Story & Values Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-[2rem] bg-white border border-[#ebe2ce] p-6 sm:p-8 shadow-sm space-y-4">
              <SectionHeader
                eyebrow="Our Story & Heritage"
                title="A simple, reassuring place to find authentic care"
                description="Muthumuni Ayurveda Suwa Madura was founded on a clear vision: Ayurvedic medicine should be transparent, approachable, and tailored to the modern lifestyle without compromising classical principles. From pulse diagnostics (Nadi Pariksha) to herbal steam baths, we ensure every step is delivered with warmth and precision."
                descriptionClassName="text-sm sm:text-base text-slate-600 leading-8"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {VALUES.map((value) => {
                const Icon = value.icon;
                return (
                  <div key={value.title} className="rounded-3xl bg-white border border-[#ebe2ce] p-6 shadow-sm hover:shadow-md transition space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#f7f3ea] border border-[#e8deca] flex items-center justify-center text-[#143d22]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#c59218] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      {value.badge}
                    </span>
                    <h3 className="text-lg font-bold text-[#143d22]">{value.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-6">{value.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Our Mission Box */}
          <div className="lg:col-span-5">
            <div className="rounded-[2.5rem] bg-[#143d22] text-white p-8 shadow-2xl sticky top-24 space-y-6">
              <SectionHeader
                eyebrow="Our Mission"
                title="Connecting patients to authentic Ayurvedic healing with modern simplicity."
                titleAs="h3"
                eyebrowClassName="text-[#d6c28d]"
                titleClassName="text-2xl sm:text-3xl text-white"
                description="We combine specialist consultations, dedicated clinic wing guidance, and real-time appointment booking so patients can step into wellness with complete clarity."
                descriptionClassName="text-sm text-slate-300 leading-7"
              />

              <div className="space-y-3 pt-2">
                <div className="rounded-2xl bg-white/10 p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#d6c28d] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-white uppercase tracking-wider block">What to expect</strong>
                    <p className="text-xs text-slate-300 mt-1">Calm clinic wings, expert advice, and clear pre-visit guidance.</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 flex items-start gap-3">
                  <Users className="w-5 h-5 text-[#d6c28d] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs font-bold text-white uppercase tracking-wider block">Who we serve</strong>
                    <p className="text-xs text-slate-300 mt-1">Patients seeking detox, arthritis care, skin healing, and daily vitality.</p>
                  </div>
                </div>
              </div>

              <Link
                to="/contact-us"
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-xs font-semibold text-[#143d22] transition hover:bg-[#f5efe4] shadow-md"
              >
                Contact Us Directly
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VISUAL SEPARATOR PICTURE BANNER 1: "Our Herbal Sanctuary & Practice" */}
      <section className="my-10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-[2.5rem] overflow-hidden border border-[#ebe2ce] shadow-2xl bg-[#143d22]">
            <img
              src="/clinics/wellness.png"
              alt="Ayurvedic Natural Herbal Remedies and Steam Therapy"
              className="w-full h-80 sm:h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#143d22]/95 via-[#143d22]/70 to-transparent" />

            <div className="absolute inset-0 p-6 sm:p-12 flex flex-col justify-center max-w-2xl text-white space-y-4">
              <Badge variant="ayurveda" className="w-fit bg-white/15 text-white border-white/20 backdrop-blur">
                Natural Pharmacopeia
              </Badge>
              <h2 className="text-2xl sm:text-4xl font-bold font-serif leading-tight">
                "Ayurveda is the art of living in natural harmony, restoring dosha balance at its root source."
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-6">
                All herbal oils, Kashayam decoctions, and medicinal balms used in our clinics are freshly formulated according
                to traditional standards.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#d6c28d]">
                  <CheckCircle2 className="w-4 h-4 text-[#d6c28d]" />
                  <span>100% Pure Herbal Extracts</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#d6c28d]">
                  <CheckCircle2 className="w-4 h-4 text-[#d6c28d]" />
                  <span>Custom Nadi Pariksha Diagnoses</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* 6. VISUAL SEPARATOR PICTURE GRID 2: "Explore All Specialized Wings" */}
      <section className="my-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-[2.5rem] bg-white border border-[#ebe2ce] p-6 sm:p-10 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <SectionHeader
                eyebrow="Specialized Care Directory"
                title="Authentic Treatment Facilities Across All Wings"
              />
              <Link
                to="/clinics"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#143d22] hover:text-[#c59218] transition"
            >
              View All Clinics Directory
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="relative rounded-2xl overflow-hidden h-40 border border-[#ebe2ce] group">
              <img src="/clinics/sandhi.png" alt="Joint Care" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/80 to-transparent" />
              <p className="absolute bottom-3 left-3 text-xs font-bold text-white">Joint & Back Care</p>
            </div>
            <div className="relative rounded-2xl overflow-hidden h-40 border border-[#ebe2ce] group">
              <img src="/clinics/twak.png" alt="Skin Care" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/80 to-transparent" />
              <p className="absolute bottom-3 left-3 text-xs font-bold text-white">Skin Health Wing</p>
            </div>
            <div className="relative rounded-2xl overflow-hidden h-40 border border-[#ebe2ce] group">
              <img src="/clinics/prasuti.png" alt="Maternity Care" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/80 to-transparent" />
              <p className="absolute bottom-3 left-3 text-xs font-bold text-white">Maternity & Fertility</p>
            </div>
            <div className="relative rounded-2xl overflow-hidden h-40 border border-[#ebe2ce] group">
              <img src="/clinics/vatha.png" alt="Nerve Care" className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143d22]/80 to-transparent" />
              <p className="absolute bottom-3 left-3 text-xs font-bold text-white">Neuromuscular Care</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final Call To Action Banner */}
      <section className="bg-[#143d22] text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(197,146,24,0.18),transparent_35%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-6 relative">
          <Badge variant="ayurveda" className="mx-auto bg-white/10 text-white border-white/20">
            Begin Your Healing Journey
          </Badge>
          <h2 className="text-3xl sm:text-5xl font-bold font-serif leading-tight max-w-3xl mx-auto">
            Ready to experience authentic Ayurvedic care?
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto text-sm sm:text-base leading-7">
            Browse our specialized clinic wings, view consulting doctor schedules, and reserve your channeling session online today.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/book/physical"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#c59218] px-8 py-4 text-sm font-bold text-white shadow-xl hover:bg-[#b08012] transition"
            >
              Book Appointment Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/clinics"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              Explore All Clinics
            </Link>
          </div>
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default AboutUsPage;
