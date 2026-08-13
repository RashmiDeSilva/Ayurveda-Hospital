import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Phone, Sparkles, User } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Badge from '../../components/common/Badge';
import SectionHeader from '../../components/common/SectionHeader';
import { CLINICS } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';
import { formatDateLabel, toDateInputValue } from '../../utils/date';

const initialFormState = {
  fullName: '',
  nic: '',
  dob: '',
  gender: '',
  phone: '',
  address: '',
  date: toDateInputValue(),
  time: '09:00 AM',
  reason: ''
};

const BookAppointmentPage = () => {
  const navigate = useNavigate();
  const { specialistId } = useParams();
  const [searchParams] = useSearchParams();
  const selectedClinicId = searchParams.get('clinic');
  const typeParam = searchParams.get('type');
  const appointmentType = typeParam === 'online' ? 'Online' : 'Physical';
  const initialDate = searchParams.get('date') || toDateInputValue();

  const [specialists, setSpecialists] = useState([]);
  const [loadingSpecialists, setLoadingSpecialists] = useState(false);
  const [selectedSpecialistId, setSelectedSpecialistId] = useState(specialistId || '');
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [booking, setBooking] = useState(false);
  const [form, setForm] = useState({
    ...initialFormState,
    date: initialDate
  });

  useEffect(() => {
    let isMounted = true;

    const loadSpecialists = async () => {
      try {
        setLoadingSpecialists(true);
        const response = await publicService.getSpecialists(selectedDate);
        if (!isMounted) {
          return;
        }

        const list = response.data || [];
        setSpecialists(list);

        const currentSelectionIsValid = selectedSpecialistId
          ? list.some((specialist) => specialist._id === selectedSpecialistId)
          : false;

        if (!currentSelectionIsValid && list.length > 0) {
          const preferredClinic = selectedClinicId
            ? list.find((specialist) => {
                const clinic = CLINICS.find((item) => item.id === selectedClinicId);
                return clinic ? specialist.clinic === clinic.name : false;
              })
            : null;
          setSelectedSpecialistId((preferredClinic || list[0])._id);
        }
      } catch (error) {
        console.error('Failed to load specialists for booking', error);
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
  }, [selectedDate, selectedClinicId]);

  useEffect(() => {
    if (!specialists.length) {
      return;
    }

    const currentSelectionIsValid = specialists.some((specialist) => specialist._id === selectedSpecialistId);
    if (currentSelectionIsValid) {
      return;
    }

    const preferredClinic = selectedClinicId
      ? specialists.find((specialist) => {
          const clinic = CLINICS.find((item) => item.id === selectedClinicId);
          return clinic ? specialist.clinic === clinic.name : false;
        })
      : null;

    setSelectedSpecialistId((preferredClinic || specialists[0])._id);
  }, [specialists, selectedClinicId, selectedSpecialistId]);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      date: selectedDate
    }));
  }, [selectedDate]);

  const selectedSpecialist = useMemo(
    () => specialists.find((specialist) => specialist._id === selectedSpecialistId),
    [specialists, selectedSpecialistId]
  );

  const handleChange = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedSpecialistId) {
      toast.error('Please choose a specialist first.');
      return;
    }

    if (!form.fullName || !form.gender || !form.phone || !form.date || !form.time) {
      toast.error('Please fill in the required fields.');
      return;
    }

    try {
      setBooking(true);
      const response = await publicService.bookAppointment({
        fullName: form.fullName,
        nic: form.nic,
        dob: form.dob,
        gender: form.gender,
        phone: form.phone,
        address: form.address,
        doctorId: selectedSpecialistId,
        date: form.date,
        time: form.time,
        type: appointmentType,
        reason: form.reason || `Booking with ${selectedSpecialist?.name || 'specialist'}`
      });

      toast.success(response.message || 'Appointment booked successfully.');
      setForm((current) => ({
        ...initialFormState,
        date: current.date,
        time: current.time
      }));
      navigate(`/specialists/${selectedSpecialistId}?date=${form.date}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f9f6ef]">
      {/* 1. Header Area with Title & Buttons */}
      <section className="relative bg-[#faf8f2] pt-10 pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/book_header.png" alt="Ayurvedic Consultation" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#faf8f2] via-transparent to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#c59218] transition">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#143d22] font-semibold">Book Appointment</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge variant="ayurveda" className="w-fit">
                {appointmentType === 'Online' ? 'Online Video Counseling' : 'Direct specialist booking'}
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#143d22] font-serif leading-tight">
                {appointmentType === 'Online' ? 'Book Online Counseling' : 'Book a Physical Visit'}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-8">
                {appointmentType === 'Online'
                  ? 'Consult with our experienced Ayurvedic doctors from the comfort of your home via secure video call.'
                  : 'Choose the specialist, add your patient details, and confirm the physical appointment.'}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/specialists"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#143d22] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#143d22]/15 transition hover:bg-[#0f311a]"
              >
                Browse specialists
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/clinics"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white px-6 py-3.5 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218] shadow-sm"
              >
                View clinics
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-sm p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <SectionHeader
                  eyebrow="Patient form"
                  title="Patient details"
                  titleClassName="mt-2 text-3xl font-bold text-[#143d22] font-serif"
                />
                <Badge variant="default">
                  {formatDateLabel(selectedDate)}
                </Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Select specialist</label>
                  <select
                    value={selectedSpecialistId}
                    onChange={(event) => setSelectedSpecialistId(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  >
                    <option value="">{loadingSpecialists ? 'Loading specialists...' : 'Choose a specialist'}</option>
                    {specialists.map((specialist) => (
                      <option key={specialist._id} value={specialist._id}>
                        {specialist.name} - {specialist.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Patient name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={handleChange('fullName')}
                      placeholder="Patient full name"
                      className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Gender *</label>
                  <select
                    value={form.gender}
                    onChange={handleChange('gender')}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Phone number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={handleChange('phone')}
                      placeholder="07X XXX XXXX"
                      className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">NIC</label>
                  <input
                    type="text"
                    value={form.nic}
                    onChange={handleChange('nic')}
                    placeholder="National ID number"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Date of birth</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={handleChange('dob')}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Appointment date *</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Appointment time *</label>
                  <select
                    value={form.time}
                    onChange={handleChange('time')}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  >
                    <option value="08:30 AM">08:30 AM</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={handleChange('address')}
                    placeholder="Optional address"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Reason for visit</label>
                  <textarea
                    value={form.reason}
                    onChange={handleChange('reason')}
                    rows={4}
                    placeholder="Tell us a little about the concern"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c59218]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={booking}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#143d22] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a] disabled:opacity-60"
              >
                {booking ? 'Booking...' : 'Confirm booking'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-[2rem] bg-[#143d22] text-white p-6 shadow-2xl sticky top-24">
              <p className="text-xs uppercase tracking-[0.25em] text-[#d6c28d]">Selected specialist</p>
              <h3 className="mt-2 text-2xl font-bold leading-tight">
                {selectedSpecialist?.name || 'Choose a specialist'}
              </h3>
              <p className="mt-3 text-sm text-slate-300 leading-6">
                {selectedSpecialist?.specialization || 'Specialist profile will appear here after selection.'}
              </p>

              <div className="mt-5 rounded-2xl bg-white/10 p-4">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#d6c28d] mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Clinic</p>
                    <p className="mt-1 text-sm font-semibold">{selectedSpecialist?.clinic || 'No clinic selected'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Selected date</p>
                <p className="mt-2 text-lg font-bold">{formatDateLabel(selectedDate)}</p>
                <p className="mt-1 text-sm text-slate-300">
                  {selectedSpecialist ? `${selectedSpecialist.bookedCount || 0} patients already booked` : 'Choose a specialist to see booking counts.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/specialists')}
                className="mt-5 w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#143d22] transition hover:bg-[#f5efe4]"
              >
                Change specialist
              </button>
            </div>

            <div className="rounded-[2rem] bg-white border border-[#ebe2ce] p-6 shadow-sm">
              <SectionHeader
                title="What happens next"
                titleAs="h3"
                titleClassName="text-xl sm:text-2xl font-bold text-[#143d22]"
              />
              <ol className="mt-4 space-y-4 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#143d22] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    1
                  </span>
                  <span>Your appointment request is sent to the selected specialist.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#143d22] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    2
                  </span>
                  <span>The system registers the patient if this is a new booking.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#143d22] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    3
                  </span>
                  <span>You can return to the specialist profile and review the updated count.</span>
                </li>
              </ol>
            </div>

            {selectedSpecialist && (
              <div className="rounded-[2rem] bg-white border border-[#ebe2ce] p-6 shadow-sm">
                <SectionHeader
                  title="Quick info"
                  titleAs="h3"
                  titleClassName="text-xl sm:text-2xl font-bold text-[#143d22]"
                />
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2e7843] mt-0.5" />
                    <span>{selectedSpecialist.experienceYears || 0}+ years of experience</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2e7843] mt-0.5" />
                    <span>{selectedSpecialist.consultationHours || 'Available by appointment'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2e7843] mt-0.5" />
                    <span>{selectedSpecialist.availableSlots || 0} slots left for the chosen date</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicSiteLayout>
  );
};

export default BookAppointmentPage;
