import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatsCard from '../../components/common/StatsCard';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import { patientService } from '../../services/patientService';
import { appointmentService } from '../../services/appointmentService';
import { UserPlus, Users, Calendar, Clock, PlusCircle, Search } from 'lucide-react';

const ReceptionistDashboard = () => {
  const [stats, setStats] = useState({ totalPatients: 0, todayAppointments: 0 });
  const [recentPatients, setRecentPatients] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [patientsRes, appRes] = await Promise.all([
          patientService.getPatients({ limit: 5 }),
          appointmentService.getAppointments({ date: new Date().toISOString().split('T')[0] })
        ]);

        setStats({
          totalPatients: patientsRes.total || 0,
          todayAppointments: appRes.count || 0
        });
        setRecentPatients(patientsRes.data || []);
        setTodayAppointments(appRes.data || []);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const patientColumns = [
    {
      header: 'Patient ID',
      accessor: 'patientId',
      render: (row) => <span className="font-bold text-ayurveda-700">{row.patientId}</span>
    },
    { header: 'Full Name', accessor: 'fullName' },
    { header: 'Phone', accessor: 'phone' },
    { header: 'Gender', accessor: 'gender' },
    {
      header: 'Actions',
      render: (row) => (
        <Link
          to={`/receptionist/patients`}
          className="text-xs font-semibold text-ayurveda-600 hover:text-ayurveda-800"
        >
          View Details
        </Link>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-ayurveda-700 to-ayurveda-900 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-ayurveda-900/10">
        <div>
          <h2 className="text-xl font-bold">Reception Desk Portal</h2>
          <p className="text-xs text-ayurveda-200 mt-1">
            Register new patients, schedule clinic visits, and search patient files.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/receptionist/register"
            className="px-4 py-2 bg-white text-ayurveda-800 font-semibold text-xs rounded-xl shadow hover:bg-ayurveda-50 transition flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Register Patient
          </Link>
          <Link
            to="/receptionist/appointments"
            className="px-4 py-2 bg-ayurveda-800 text-white font-semibold text-xs rounded-xl border border-ayurveda-600 hover:bg-ayurveda-700 transition flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Appointments
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <StatsCard
          title="Total Registered Patients"
          value={stats.totalPatients}
          icon={Users}
          description="Total active patients in clinic"
          color="emerald"
        />
        <StatsCard
          title="Today's Appointments"
          value={stats.todayAppointments}
          icon={Calendar}
          description="Scheduled visits for today"
          color="blue"
        />
      </div>

      {/* Grid of Recent Patients & Today's Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registrations */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Recently Registered Patients</h3>
            <Link
              to="/receptionist/patients"
              className="text-xs font-semibold text-ayurveda-600 hover:underline"
            >
              View All
            </Link>
          </div>
          <Table columns={patientColumns} data={recentPatients} isLoading={loading} />
        </div>

        {/* Today's Appointments */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Today's Scheduled Appointments</h3>
            <Link
              to="/receptionist/appointments"
              className="text-xs font-semibold text-ayurveda-600 hover:underline"
            >
              Manage
            </Link>
          </div>

          {loading ? (
            <div className="py-6 text-center text-xs text-slate-400">Loading...</div>
          ) : todayAppointments.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No appointments scheduled for today.</p>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((app) => (
                <div
                  key={app._id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-ayurveda-100 text-ayurveda-700">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {app.patientId?.fullName || 'Patient'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Time: {app.time} • Doctor: {app.doctorId?.name}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      app.status === 'Completed'
                        ? 'success'
                        : app.status === 'Cancelled'
                        ? 'danger'
                        : 'info'
                    }
                  >
                    {app.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
