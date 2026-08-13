import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import StatsCard from '../../components/common/StatsCard';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import { userService } from '../../services/userService';
import { patientService } from '../../services/patientService';
import { Users, UserCheck, ShieldCheck, FileText, Settings } from 'lucide-react';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalPatients: 0, doctors: 0, receptionists: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [usersRes, patientsRes] = await Promise.all([
          userService.getUsers(),
          patientService.getPatients({ limit: 1 })
        ]);

        const allUsers = usersRes.data || [];
        setUsers(allUsers);
        setStats({
          totalUsers: allUsers.length,
          totalPatients: patientsRes.total || 0,
          doctors: allUsers.filter((u) => u.role === 'doctor').length,
          receptionists: allUsers.filter((u) => u.role === 'receptionist').length
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const userColumns = [
    { header: 'Name', accessor: 'name', render: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
    { header: 'Email', accessor: 'email' },
    {
      header: 'Role',
      render: (row) => (
        <Badge variant={row.role === 'admin' ? 'danger' : row.role === 'doctor' ? 'ayurveda' : 'info'}>
          {row.role}
        </Badge>
      )
    },
    {
      header: 'Status',
      render: (row) => <Badge variant={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'Active' : 'Inactive'}</Badge>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Admin Control Center</h2>
          <p className="text-xs text-purple-200 mt-1">Manage system staff accounts, view audit reports, and configure clinic settings.</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-white text-purple-900 font-semibold text-xs rounded-xl shadow hover:bg-purple-50 transition"
          >
            Manage Users
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard title="Total System Users" value={stats.totalUsers} icon={Users} color="purple" />
        <StatsCard title="Ayurvedic Doctors" value={stats.doctors} icon={UserCheck} color="emerald" />
        <StatsCard title="Reception Staff" value={stats.receptionists} icon={ShieldCheck} color="blue" />
        <StatsCard title="Total Patients" value={stats.totalPatients} icon={FileText} color="amber" />
      </div>

      {/* User Accounts Overview */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">System Staff Accounts</h3>
          <Link to="/admin/users" className="text-xs font-semibold text-purple-700 hover:underline">
            View & Add Users
          </Link>
        </div>

        <Table columns={userColumns} data={users} isLoading={loading} />
      </div>
    </div>
  );
};

export default AdminDashboard;
