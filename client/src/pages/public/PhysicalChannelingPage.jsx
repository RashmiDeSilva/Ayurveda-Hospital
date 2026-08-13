import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Stethoscope, MapPin, Heart, Leaf, CalendarCheck, ListOrdered, Clock, HeartPulse, ArrowRight, CalendarDays, User, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import SectionHeader from '../../components/common/SectionHeader';
import { publicService } from '../../services/publicService';
import { CLINICS } from '../../data/publicCatalog';
import { toDateInputValue } from '../../utils/date';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

const initialFormState = {
  fullName: '', phone: '', age: '', gender: '', date: toDateInputValue(), time: '09:00 AM', reason: '', specialist: '', clinic: ''
};

const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218] transition";
const selectCls = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218] appearance-none transition";
const labelCls = "block text-sm font-semibold text-slate-700 mb-1.5";
const playfair = { fontFamily: "'Playfair Display', Georgia, serif" };

const PhysicalChannelingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const specialistParam = searchParams.get('specialist') || searchParams.get('specialistId') || searchParams.get('doctor');
  const dateParam = searchParams.get('date');
  const clinicParam = searchParams.get('clinic');

  const [form, setForm] = useState(() => ({
    ...initialFormState,
    specialist: specialistParam || '',
    date: dateParam || toDateInputValue(),
    clinic: clinicParam || ''
  }));
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [myBookings, setMyBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Auto pre-fill user info for logged in patients
  useEffect(() => {
    if (isAuthenticated && user) {
      setForm(prev => ({
        ...prev,
        fullName: prev.fullName || user.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        gender: prev.gender || user.gender || ''
      }));
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await publicService.getSpecialists();
        const list = res.data || [];
        if (mounted) {
          setSpecialists(list);
          if (specialistParam) {
            const matched = list.find(s => s._id === specialistParam || s.id === specialistParam);
            if (matched) {
              setForm(prev => ({
                ...prev,
                specialist: matched._id,
                ...(matched.clinic && !prev.clinic ? {
                  clinic: CLINICS.find(c => c.name === matched.clinic || c.id === matched.clinic)?.id || prev.clinic
                } : {})
              }));
            }
            setTimeout(() => {
              document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
            }, 300);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [specialistParam]);

  // Fetch patient's physical bookings
  useEffect(() => {
    if (!isAuthenticated) return;
    let mounted = true;
    const fetchBookings = async () => {
      try {
        setLoadingBookings(true);
        const res = await api.get('/patients/me');
        if (mounted) {
          const allAppointments = res.data?.data?.appointments || [];
          const physicalBookings = allAppointments.filter(
            a => (a.type === 'Physical' || !a.type) && a.status !== 'Cancelled'
          );
          setMyBookings(physicalBookings);
        }
      } catch (err) {
        console.error('Failed to load bookings:', err);
      } finally {
        if (mounted) setLoadingBookings(false);
      }
    };
    fetchBookings();
    return () => { mounted = false; };
  }, [isAuthenticated, booking]);

  const handleChange = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const selectedSpecialist = useMemo(() => specialists.find(s => s._id === form.specialist), [specialists, form.specialist]);

  // Filter specialists by selected clinic (keep selected specialist visible even if clinic changes)
  const filteredSpecialists = useMemo(() => {
    if (!form.clinic) return specialists;
    const clinic = CLINICS.find(c => c.id === form.clinic);
    if (!clinic) return specialists;
    return specialists.filter(s => s.clinic === clinic.name || s._id === form.specialist);
  }, [specialists, form.clinic, form.specialist]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to your patient account to book an appointment.');
      navigate('/login', { state: { returnUrl: location.pathname + location.search } });
      return;
    }
    if (user?.role !== 'patient') {
      toast.error('Only registered patient accounts can book appointments.');
      return;
    }
    if (!form.fullName || !form.phone || !form.gender || !form.specialist || !form.date || !form.time) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (!agreed) {
      toast.error('Please agree to the Terms & Conditions.');
      return;
    }
    try {
      setBooking(true);
      const res = await publicService.bookAppointment({
        fullName: form.fullName,
        phone: form.phone,
        gender: form.gender,
        doctorId: form.specialist,
        date: form.date,
        time: form.time,
        type: 'Physical',
        reason: form.reason || `Physical channeling with ${selectedSpecialist?.name || 'specialist'}`
      });
      toast.success(res.message || 'Physical appointment booked successfully!');
      setForm({ ...initialFormState, date: form.date });
      setTimeout(() => {
        document.getElementById('my-bookings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* ───── HERO SECTION ───── */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/physical_hero.jpg" alt="Physical channeling background" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#faf8f2]/96 via-[#faf8f2]/86 to-[#faf8f2]/55"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <a href="/" className="hover:text-[#c59218] transition">
              Home
            </a>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">Physical Channeling</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                In-person consultation
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight whitespace-nowrap">
                Physical Channeling
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                Visit our Ayurvedic clinics, meet the specialists in person, and choose a convenient appointment time.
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
              <button
                onClick={() => document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white px-6 py-3.5 text-sm font-semibold text-[#143d22] shadow-sm transition hover:border-[#c59218] hover:text-[#c59218]"
              >
                Consultations
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ───── INFO BAR ───── */}
      <section className="relative w-full bg-[#f9f6ef] pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-[2rem] shadow-sm border border-[#ebe2ce] p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
              {[
                { icon: Stethoscope, title: 'Experienced doctors', desc: 'Skilled & certified specialists' },
                { icon: MapPin, title: 'Multiple clinic units', desc: 'Choose the most convenient location' },
                { icon: Heart, title: 'Personalized care', desc: 'One to one consultation and follow-up' }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#faf8f2] border border-[#ebe2ce] flex items-center justify-center text-[#2e7843] shrink-0">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-[#143d22]">{item.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───── MY BOOKINGS (for authenticated patients) ───── */}
      {isAuthenticated && (
        <section id="my-bookings" className="py-10 lg:py-12 bg-[#f9f6ef]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeader
              eyebrow="Physical Section"
              title="My Bookings"
              titleAs="h2"
              titleClassName="text-2xl sm:text-3xl font-bold text-[#143d22]"
              className="mb-8"
            />

            {loadingBookings ? (
              <div className="py-8 text-center">
                <div className="w-6 h-6 border-2 border-[#143d22] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-slate-500">Loading your bookings...</p>
              </div>
            ) : myBookings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#ebe2ce] p-8 text-center shadow-sm">
                <CalendarDays className="w-10 h-10 text-[#c59218]/40 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-600">No physical appointments found.</p>
                <p className="text-xs text-slate-400 mt-1">Book your first physical appointment below.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {myBookings.map(apt => (
                  <div key={apt._id} className="bg-white rounded-2xl border border-[#ebe2ce] p-5 shadow-sm hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#143d22]/10 text-[#143d22] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold uppercase">{new Date(apt.date).toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-lg font-black leading-none">{new Date(apt.date).getDate()}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 text-sm truncate">Dr. {apt.doctorId?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500">{apt.doctorId?.specialization || 'Specialist'}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] bg-[#c59218]/10 text-[#a06f11] px-2 py-0.5 rounded">
                            Physical
                          </span>
                          <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{apt.time}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            apt.status === 'Scheduled' ? 'bg-emerald-50 text-emerald-700' :
                            apt.status === 'Completed' ? 'bg-blue-50 text-blue-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>{apt.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───── BOOKING FORM ───── */}
      <section id="booking-form" className="py-12 lg:py-16 bg-[#f9f6ef]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            eyebrow="Booking form"
            title="Book Physical Appointment"
            titleAs="h2"
            titleClassName="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#143d22]"
            className="mb-10"
          />

          <div className="max-w-4xl mx-auto">
            {!isAuthenticated && (
              <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-amber-900">Patient Login Required</h4>
                    <p className="text-xs text-amber-700 mt-0.5">Please sign in to your patient account to book an appointment.</p>
                  </div>
                </div>
                <Link
                  to="/login"
                  state={{ returnUrl: location.pathname + location.search }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-[#0f311a] shrink-0"
                >
                  Sign In to Book
                </Link>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Patient Name *</label>
                    <input type="text" value={form.fullName} onChange={handleChange('fullName')} placeholder="Enter your full name" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number *</label>
                    <input type="tel" value={form.phone} onChange={handleChange('phone')} placeholder="07X XXX XXXX" className={inputCls} />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Select Clinic *</label>
                    <select value={form.clinic} onChange={handleChange('clinic')} className={selectCls}>
                      <option value="">Select a clinic</option>
                      {CLINICS.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Select Doctor *</label>
                    <select value={form.specialist} onChange={handleChange('specialist')} className={selectCls}>
                      <option value="">{loading ? 'Loading...' : 'Select doctor'}</option>
                      {filteredSpecialists.map(s => (
                        <option key={s._id} value={s._id}>{s.name} - {s.specialization}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Age</label>
                    <input type="number" value={form.age} onChange={handleChange('age')} placeholder="Enter your age" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Gender *</label>
                    <div className="flex items-center gap-6 mt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="gender" value="Male" checked={form.gender === 'Male'} onChange={handleChange('gender')}
                          className="w-4 h-4 accent-[#143d22]" />
                        <span className="text-sm text-slate-700">Male</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="gender" value="Female" checked={form.gender === 'Female'} onChange={handleChange('gender')}
                          className="w-4 h-4 accent-[#143d22]" />
                        <span className="text-sm text-slate-700">Female</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Appointment Date *</label>
                    <input type="date" value={form.date} onChange={handleChange('date')} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Preferred Time *</label>
                    <select value={form.time} onChange={handleChange('time')} className={selectCls}>
                      <option value="08:30 AM">08:30 AM</option>
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Reason for Visit *</label>
                  <input type="text" value={form.reason} onChange={handleChange('reason')} placeholder="Enter the reason" className={inputCls} />
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="w-4 h-4 rounded accent-[#143d22]" />
                    <span className="text-sm text-slate-600">I agree to the <span className="text-[#c59218] font-semibold underline cursor-pointer">Terms & Conditions</span></span>
                  </label>
                  <button
                    type="submit"
                    disabled={booking}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#143d22] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/15 hover:bg-[#0f311a] transition disabled:opacity-60"
                  >
                    {booking ? 'Booking...' : 'Book Physical Appointment'} 📅
                  </button>
                </div>
            </form>
          </div>
        </div>
      </section>

      {/* ───── FEATURE CARDS ───── */}
      <section className="py-12 lg:py-16 bg-[#f9f6ef]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: CalendarCheck, title: 'Easy Booking', desc: 'Book your visit in just a few steps' },
              { icon: ListOrdered, title: 'Queue Management', desc: 'Get your queue number in advance' },
              { icon: Clock, title: 'Minimal Waiting', desc: 'Timely appointments for your convenience' },
              { icon: HeartPulse, title: 'Complete Care', desc: 'From consultation to treatment' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 text-center border border-[#ebe2ce] shadow-sm hover:shadow-md transition">
                <div className="w-14 h-14 rounded-full bg-[#143d22] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#143d22]/20">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-sm font-bold text-[#143d22] mb-1">{item.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── QUOTE FOOTER ───── */}
      <section className="py-12 lg:py-16 bg-[#f9f6ef]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <p className="text-3xl sm:text-4xl italic text-[#143d22] leading-snug" style={playfair}>
              "Let Ayurveda be your guide to a healthy and peaceful life."
            </p>
            <div className="h-1 w-16 bg-[#c59218] rounded-full mx-auto"></div>
          </div>
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default PhysicalChannelingPage;
