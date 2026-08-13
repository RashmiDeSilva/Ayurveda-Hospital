import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar';
import StatsCard from '../../components/common/StatsCard';
import Button from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { Search, Stethoscope, Users, Calendar, ArrowRight, UserCheck, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

const DoctorDashboard = () => {
  const [phoneSearch, setPhoneSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [onlineAppointments, setOnlineAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  React.useEffect(() => {
    let isMounted = true;
    const fetchRecent = async () => {
      try {
        setLoadingRecent(true);
        const res = await patientService.getPatients({ limit: 6 });
        if (isMounted) {
          setRecentPatients(res.data || []);
        }
      } catch (err) {
        console.error('Failed to load recent patients:', err);
      } finally {
        if (isMounted) {
          setLoadingRecent(false);
        }
      }
    };
    const fetchOnlineAppointments = async () => {
      if (!user?._id) return;
      try {
        setLoadingAppointments(true);
        // Using the general API service if specialized doesn't exist, but since it's Doctor dashboard we use api service
        const res = await api.get(`/appointments?doctorId=${user._id}`);
        if (isMounted) {
          const upcomingOnline = (res.data?.data || [])
            .filter(a => a.type === 'Online' && a.status === 'Scheduled');
          setOnlineAppointments(upcomingOnline);
        }
      } catch (err) {
        console.error('Failed to load appointments:', err);
      } finally {
        if (isMounted) {
          setLoadingAppointments(false);
        }
      }
    };
    fetchRecent();
    fetchOnlineAppointments();
    return () => { isMounted = false; };
  }, [user]);

  const handleSearch = async (query) => {
    setPhoneSearch(query);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    try {
      setSearching(true);
      const res = await patientService.searchPatients(query);
      setResults(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Doctor Hero Search Section */}
      <div className="bg-gradient-to-br from-ayurveda-900 via-ayurveda-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-ayurveda-950/20 border border-ayurveda-700/50 relative overflow-hidden">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-gold-300 text-xs font-semibold backdrop-blur-md border border-white/10">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Ayurvedic Medical Doctor Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Quick Patient Medical Lookup
          </h1>
          <p className="text-sm text-ayurveda-100 font-normal leading-relaxed">
            Enter the patient's telephone number, NIC, or Patient ID to access complete medical history, previous treatment visits, lab reports, and prescriptions.
          </p>

          {/* Search Input Box */}
          <div className="pt-2">
            <SearchBar
              value={phoneSearch}
              onChange={handleSearch}
              onClear={() => {
                setPhoneSearch('');
                setResults([]);
              }}
              placeholder="Enter Patient Telephone (e.g. 0771234567), NIC, or ID..."
              className="shadow-2xl"
            />
          </div>
        </div>
      </div>
      
      {/* Online Appointments Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Video className="w-4 h-4 text-emerald-600" />
          Upcoming Online Sessions
        </h3>
        {loadingAppointments ? (
          <div className="py-4 text-center text-slate-400">
            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          </div>
        ) : onlineAppointments.length === 0 ? (
          <div className="py-6 text-center bg-emerald-50/50 rounded-xl border border-emerald-100">
            <p className="text-sm font-semibold text-emerald-800">No upcoming online sessions</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {onlineAppointments.map((apt) => (
              <div key={apt._id} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <p className="font-bold text-slate-800">{apt.patientId?.fullName}</p>
                  <p className="text-xs text-slate-600 font-medium">
                    {new Date(apt.date).toLocaleDateString()} • {apt.time}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/counseling-room/${apt._id}`)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm transition"
                >
                  <Video className="w-4 h-4" />
                  Start Session
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time Search Results Section */}
      {/* Real-time Search Results Section */}
      {phoneSearch ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Search className="w-4 h-4 text-ayurveda-600" />
            Search Results ({results.length})
          </h3>

          {searching ? (
            <div className="py-8 text-center text-slate-400">
              <div className="w-6 h-6 border-2 border-ayurveda-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs font-medium">Searching patient records...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-sm font-semibold text-slate-600">No patient record found matching "{phoneSearch}"</p>
              <p className="text-xs text-slate-400 mt-1">Please ask the receptionist to register the patient first.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((patient) => (
                <div
                  key={patient._id}
                  onClick={() => navigate(`/doctor/patient/${patient._id}`)}
                  className="p-4 rounded-xl border border-slate-200 hover:border-ayurveda-500 hover:shadow-md transition cursor-pointer bg-slate-50/50 flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-ayurveda-700 text-sm">{patient.patientId}</span>
                      <span className="text-xs bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded">
                        {patient.gender}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 text-base">{patient.fullName}</p>
                    <p className="text-xs text-slate-500 font-medium">
                      Tel: {patient.phone} • NIC: {patient.nic || 'N/A'}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-ayurveda-100 text-ayurveda-700 flex items-center justify-center group-hover:bg-ayurveda-600 group-hover:text-white transition">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-ayurveda-600" />
            Recently Registered Patients
          </h3>
          
          {loadingRecent ? (
            <div className="py-8 text-center text-slate-400">
              <div className="w-6 h-6 border-2 border-ayurveda-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-xs font-medium">Loading recent patients...</p>
            </div>
          ) : recentPatients.length === 0 ? (
            <div className="py-8 text-center bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-sm font-semibold text-slate-600">No patients registered yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentPatients.map((patient) => (
                <div
                  key={patient._id}
                  onClick={() => navigate(`/doctor/patient/${patient._id}`)}
                  className="p-4 rounded-xl border border-slate-200 hover:border-ayurveda-500 hover:shadow-md transition cursor-pointer bg-slate-50/50 flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-ayurveda-700 text-sm">{patient.patientId}</span>
                      <span className="text-xs bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded">
                        {patient.gender}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 text-base">{patient.fullName}</p>
                    <p className="text-xs text-slate-500 font-medium">
                      Tel: {patient.phone} • NIC: {patient.nic || 'N/A'}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-ayurveda-100 text-ayurveda-700 flex items-center justify-center group-hover:bg-ayurveda-600 group-hover:text-white transition">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <StatsCard
          title="Patient Lookup"
          value="Instant"
          icon={Search}
          description="By phone number"
          color="emerald"
        />
        <StatsCard
          title="Medical Records"
          value="Comprehensive"
          icon={UserCheck}
          description="Visits, Prescriptions & Reports"
          color="blue"
        />
        <StatsCard
          title="Prescriptions"
          value="Printable"
          icon={Stethoscope}
          description="Instant PDF format"
          color="purple"
        />
      </div>
    </div>
  );
};

export default DoctorDashboard;
