import React, { useState, useEffect } from 'react';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import { userService } from '../../services/userService';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { Calendar, Plus, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AppointmentsPage = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Appointment Form State
  const [patientSearch, setPatientSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [appDate, setAppDate] = useState('');
  const [appTime, setAppTime] = useState('09:00 AM');
  const [reason, setReason] = useState('');

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await appointmentService.getAppointments({ date: filterDate });
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [filterDate]);

  const openNewModal = async () => {
    setIsModalOpen(true);
    try {
      const res = await userService.getUsers();
      const docs = res.data.filter((u) => u.role === 'doctor' && u.isActive);
      setDoctors(docs);
      if (docs.length > 0) setSelectedDoctor(docs[0]._id);
    } catch (err) {
      console.error('Failed to load doctors list', err);
    }
  };

  const handlePatientSearch = async (val) => {
    setPatientSearch(val);
    if (val.trim().length > 1) {
      try {
        const res = await patientService.searchPatients(val);
        setSearchResults(res.data || []);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !selectedDoctor || !appDate || !appTime) {
      toast.error('Please select patient, doctor, date, and time.');
      return;
    }

    try {
      await appointmentService.createAppointment({
        patientId: selectedPatient._id,
        doctorId: selectedDoctor,
        date: appDate,
        time: appTime,
        reason
      });

      toast.success('Appointment scheduled successfully!');
      setIsModalOpen(false);
      setSelectedPatient(null);
      setPatientSearch('');
      setReason('');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule appointment');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await appointmentService.updateStatus(id, newStatus);
      toast.success(`Appointment marked as ${newStatus}`);
      fetchAppointments();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const columns = [
    {
      header: 'Patient Details',
      render: (row) => (
        <div>
          <p className="font-bold text-slate-800">{row.patientId?.fullName || 'N/A'}</p>
          <p className="text-xs text-slate-500">
            ID: {row.patientId?.patientId} • Tel: {row.patientId?.phone}
          </p>
        </div>
      )
    },
    {
      header: 'Doctor',
      render: (row) => <span className="font-medium text-slate-700">{row.doctorId?.name || 'Doctor'}</span>
    },
    {
      header: 'Date & Time',
      render: (row) => (
        <div>
          <p className="font-semibold text-ayurveda-800">
            {new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
          <p className="text-xs text-slate-500">{row.time}</p>
        </div>
      )
    },
    {
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'Completed'
              ? 'success'
              : row.status === 'Cancelled'
              ? 'danger'
              : 'info'
          }
        >
          {row.status}
        </Badge>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {row.status === 'Scheduled' && (
            <>
              <button
                onClick={() => handleStatusChange(row._id, 'Completed')}
                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                title="Mark Completed"
              >
                <CheckCircle className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleStatusChange(row._id, 'Cancelled')}
                className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                title="Cancel Appointment"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Clinic Appointments</h2>
          <p className="text-xs text-slate-500">Schedule and manage doctor visit appointments</p>
        </div>
        <Button icon={Plus} onClick={openNewModal}>
          Schedule Appointment
        </Button>
      </div>

      {/* Date Filter */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
        <label className="text-xs font-semibold text-slate-700">Filter by Date:</label>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-ayurveda-500"
        />
        {filterDate && (
          <button
            onClick={() => setFilterDate('')}
            className="text-xs text-ayurveda-600 font-medium hover:underline"
          >
            Show All
          </button>
        )}
      </div>

      <Table columns={columns} data={appointments} isLoading={loading} emptyMessage="No appointments found." />

      {/* Schedule Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New Appointment">
        <form onSubmit={handleCreateAppointment} className="space-y-4">
          {/* Patient Search & Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Search Patient *</label>
            {selectedPatient ? (
              <div className="p-3 bg-ayurveda-50 border border-ayurveda-200 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-ayurveda-900">{selectedPatient.fullName}</p>
                  <p className="text-xs text-ayurveda-700">
                    ID: {selectedPatient.patientId} • Phone: {selectedPatient.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="text-xs text-rose-600 hover:underline font-semibold"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="relative">
                <Input
                  placeholder="Type telephone number, NIC, or Patient ID..."
                  value={patientSearch}
                  onChange={(e) => handlePatientSearch(e.target.value)}
                />
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 z-20 bg-white border border-slate-200 rounded-xl shadow-xl mt-1 max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {searchResults.map((p) => (
                      <div
                        key={p._id}
                        onClick={() => {
                          setSelectedPatient(p);
                          setSearchResults([]);
                        }}
                        className="p-2.5 hover:bg-slate-50 cursor-pointer text-xs"
                      >
                        <p className="font-bold text-slate-800">{p.fullName}</p>
                        <p className="text-slate-500">
                          {p.patientId} • {p.phone} • NIC: {p.nic || 'N/A'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Doctor Selection */}
          <Input
            label="Assigned Doctor *"
            type="select"
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            options={doctors.map((d) => ({ label: d.name, value: d._id }))}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date *"
              type="date"
              value={appDate}
              onChange={(e) => setAppDate(e.target.value)}
              required
            />
            <Input
              label="Time Slot *"
              value={appTime}
              onChange={(e) => setAppTime(e.target.value)}
              placeholder="e.g. 10:30 AM"
              required
            />
          </div>

          <Input
            label="Reason for Visit"
            type="textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Main symptoms or routine checkup notes"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Appointment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AppointmentsPage;
