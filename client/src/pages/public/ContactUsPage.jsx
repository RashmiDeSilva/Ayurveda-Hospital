import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, Mail, MapPin, MessageCircle, Phone, Send, User } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import SectionHeader from '../../components/common/SectionHeader';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  message: ''
};

const ContactUsPage = () => {
  const [form, setForm] = useState(initialForm);
  const [sending, setSending] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSending(true);

    window.setTimeout(() => {
      toast.success('Thanks for reaching out. We will contact you soon.');
      setForm(initialForm);
      setSending(false);
    }, 450);
  };

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/contact_header.png" alt="Ayurvedic Reception" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">Contact Us</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                Contact the clinic
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                Contact Us
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                Need help choosing a clinic or specialist? Contact the team and we&apos;ll guide you to the right
                page or help you book a visit.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/book/physical"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#143d22] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#143d22]/15 transition hover:bg-[#0f311a]"
              >
                Consultations
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="tel:+94771234567"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white px-6 py-3.5 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218] shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#c59218]" />
                Call us
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <Phone className="w-5 h-5 text-[#2e7843]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Phone</h3>
            <p className="mt-2 text-sm text-slate-600">+94 77 123 4567</p>
          </div>
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <Mail className="w-5 h-5 text-[#c59218]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Email</h3>
            <p className="mt-2 text-sm text-slate-600">info@muthumuniayurveda.lk</p>
          </div>
          <div className="rounded-3xl bg-white border border-[#ebe2ce] p-5 shadow-sm">
            <Clock className="w-5 h-5 text-[#2e7843]" />
            <h3 className="mt-3 text-lg font-bold text-[#143d22]">Opening hours</h3>
            <p className="mt-2 text-sm text-slate-600">Monday to Sunday, 8:00 AM - 6:00 PM</p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-sm p-6 sm:p-8 space-y-5"
            >
              <SectionHeader
                eyebrow="Send a message"
                title="We will get back to you"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={form.name}
                      onChange={handleChange('name')}
                      placeholder="Your name"
                      className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="07X XXX XXXX"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Preferred help</label>
                  <select className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]">
                    <option>General inquiry</option>
                    <option>Book a clinic</option>
                    <option>Book a specialist</option>
                    <option>Treatment information</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Message</label>
                  <textarea
                    value={form.message}
                    onChange={handleChange('message')}
                    rows={5}
                    placeholder="Tell us what you need help with"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#143d22] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a] disabled:opacity-60"
              >
                {sending ? 'Sending...' : 'Send message'}
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[2rem] bg-[#143d22] text-white p-6 shadow-2xl sticky top-24">
              <SectionHeader
                eyebrow="Visit us"
                title="MUTHUMUNI AYURVEDA SUWA MADURA"
                titleAs="h3"
                eyebrowClassName="text-[#d6c28d]"
                titleClassName="mt-2 text-2xl font-bold leading-tight text-white"
              />
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl bg-white/10 p-4 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#d6c28d] mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Address</p>
                    <p className="mt-1 text-sm">No. 123, Ayurveda Road, Colombo 07, Sri Lanka</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-4 flex items-start gap-3">
                  <CalendarDays className="w-4 h-4 text-[#d6c28d] mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Booking help</p>
                    <p className="mt-1 text-sm">Use the book appointment page for direct specialist reservations.</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="tel:+94771234567"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#143d22] transition hover:bg-[#f5efe4]"
                >
                  <Phone className="w-4 h-4" />
                  Call now
                </a>
                <Link
                  to="/book/physical"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Book now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-[2rem] bg-white border border-[#ebe2ce] p-6 shadow-sm">
              <SectionHeader
                title="Quick links"
                titleAs="h3"
                titleClassName="text-xl font-bold text-[#143d22]"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/clinics" className="rounded-full bg-[#f7f3ea] px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#143d22]">
                  Clinics
                </Link>
                <Link to="/specialists" className="rounded-full bg-[#f7f3ea] px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#143d22]">
                  Specialists
                </Link>
                <Link to="/treatments" className="rounded-full bg-[#f7f3ea] px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#143d22]">
                  Treatments
                </Link>
                <Link to="/about-us" className="rounded-full bg-[#f7f3ea] px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#143d22]">
                  About Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default ContactUsPage;
