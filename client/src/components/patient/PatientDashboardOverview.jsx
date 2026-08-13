import React, { useEffect, useState } from 'react';
import { CalendarDays, Clock, FileText, UserCircle, Phone, Droplet, ArrowRight, Activity, MapPin, Video, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100'
  };

  return (
    <div className="rounded-2xl border border-[#ebe2ce] bg-white p-5 shadow-sm flex flex-col gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colorMap[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{title}</p>
      </div>
    </div>
  );
};

const PatientDashboardOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const response = await api.get('/patient/me');
        setData(response.data.data);
      } catch (error) {
        console.error('Failed to fetch patient data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-10 h-10 border-4 border-[#143d22] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data || !data.profile) {
    return (
      <div className="relative overflow-hidden py-16 sm:py-20 bg-[#ede9d8]">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/home_hero_bg.jpg"
            alt=""
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#ede9d8]/96 via-[#ede9d8]/88 to-[#ede9d8]/76"></div>
          <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#c9a86a]/10 to-transparent"></div>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-[2rem] border border-white/70 bg-white/60 backdrop-blur-xl shadow-2xl shadow-[#143d22]/10 px-6 py-10 sm:px-10 sm:py-12">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
              <div className="text-center sm:text-left">
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#143d22] font-serif leading-[0.95] drop-shadow-sm">
                  Welcome, {user?.name?.split(' ')[0] || 'Patient'}
                </h2>
                <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-8">
                  Your personal space for appointments, profile details, and Ayurvedic care updates. Complete your profile
                  to unlock the full experience and keep everything ready for your next visit.
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">Account Email</p>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#d7ceb9] bg-white/80 px-4 py-2 text-sm font-semibold text-[#143d22] shadow-sm">
                  <Mail className="w-4 h-4 text-[#c59218]" />
                  <span className="max-w-[240px] truncate">{user?.email || 'Not available'}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center sm:justify-start">
              <Link
                to="/patient/profile-edit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#c59218] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#c59218]/20 transition hover:bg-[#b08112]"
              >
                Complete Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { profile, appointments, visits } = data;
  const upcomingAppointments = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'Cancelled');

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 lg:pt-10 lg:pb-16 z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#143d22] font-serif">
            Ayubowan, {profile.firstName || profile.fullName.split(' ')[0]}
          </h1>
          <p className="mt-2 text-slate-600 text-lg">Here is an overview of your Ayurvedic wellness journey.</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#d7ceb9] bg-white/90 px-4 py-2 shadow-sm">
            <Mail className="w-4 h-4 text-[#c59218]" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Email</p>
              <p className="max-w-[240px] truncate text-sm font-semibold text-[#143d22]">{user?.email || 'Not available'}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/book/physical"
              className="inline-flex items-center gap-2 rounded-xl bg-[#c59218] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#c59218]/20 transition hover:bg-[#b08112]"
            >
              <CalendarDays className="w-4 h-4" />
              Book New
            </Link>
            <Link
              to="/patient/profile-edit"
              className="inline-flex items-center gap-2 rounded-xl border border-[#d7ceb9] bg-white px-5 py-2.5 text-sm font-semibold text-[#143d22] transition hover:border-[#c59218] hover:text-[#c59218]"
            >
              <UserCircle className="w-4 h-4" />
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard title="Upcoming" value={upcomingAppointments.length} icon={CalendarDays} color="emerald" />
            <StatCard title="Past Visits" value={visits.length} icon={Clock} color="blue" />
            <StatCard title="Conditions" value={profile.medicalConditions?.length || 0} icon={Activity} color="amber" />
            <StatCard title="Allergies" value={profile.allergies?.length || 0} icon={Droplet} color="rose" />
          </div>

          <div className="rounded-2xl border border-[#ebe2ce] bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-[#ebe2ce] bg-[#faf8f2] flex justify-between items-center">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#c59218]" />
                Upcoming Appointments
              </h3>
            </div>
            <div className="divide-y divide-[#ebe2ce]">
              {upcomingAppointments.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <p>No upcoming appointments found.</p>
                  <Link to="/book/physical" className="text-[#c59218] font-medium hover:underline mt-2 inline-block">Book one now</Link>
                </div>
              ) : (
                upcomingAppointments.map(apt => (
                  <div key={apt._id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50 transition">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold uppercase">{new Date(apt.date).toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-lg font-black leading-none">{new Date(apt.date).getDate()}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">Dr. {apt.doctorId?.name || 'Unknown'}</p>
                        <p className="text-sm text-slate-500">{apt.doctorId?.specialization || 'Specialist'}</p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right w-full sm:w-auto flex flex-col sm:items-end gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-700 bg-slate-100 inline-block px-2.5 py-1 rounded-md">{apt.time}</p>
                        <p className="text-xs text-slate-500 mt-1 capitalize">{apt.type || 'Physical'} • {apt.status}</p>
                      </div>
                      
                      {apt.type === 'Online' && apt.status === 'Scheduled' && (
                        <Link 
                          to={`/counseling-room/${apt._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition shadow-sm"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Session
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-[#ebe2ce] bg-white shadow-sm overflow-hidden sticky top-24">
            <div className="px-6 py-5 border-b border-[#ebe2ce] bg-[#143d22] text-white">
              <h3 className="font-semibold flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-[#c59218]" />
                Profile Snapshot
              </h3>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <UserCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Patient ID</p>
                  <p className="font-semibold text-slate-800">{profile.patientId}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Contact</p>
                  <p className="font-semibold text-slate-800">{profile.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Droplet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Blood Group</p>
                  <p className="font-semibold text-slate-800">{profile.bloodGroup || 'Unknown'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Location</p>
                  <p className="font-semibold text-slate-800 truncate max-w-[200px]" title={`${profile.district || ''}, ${profile.province || ''}`}>
                    {profile.district ? `${profile.district}, ${profile.province}` : 'Not provided'}
                  </p>
                </div>
              </div>
              <Link to="/patient/profile-edit" className="mt-4 w-full flex items-center justify-between text-sm font-semibold text-[#143d22] hover:text-[#c59218] transition group">
                View Full Medical History
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PatientDashboardOverview;
