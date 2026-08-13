import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import SearchBar from '../../components/common/SearchBar';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { UserPlus, Eye, Edit, Phone, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const PatientList = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const canViewProfile = ['doctor', 'admin', 'therapist', 'nurse', 'intern'].includes(user?.role);
  const canEditPatient = ['admin', 'receptionist'].includes(user?.role);

  const fetchPatients = async (query = '') => {
    try {
      setLoading(true);
      const res = await patientService.getPatients({ search: query, limit: 50 });
      setPatients(res.data || []);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(searchTerm);
  }, [searchTerm]);

  const handleEditClick = (patient) => {
    setSelectedPatient(patient);
    setEditFormData({
      fullName: patient.fullName,
      nic: patient.nic || '',
      phone: patient.phone,
      alternatePhone: patient.alternatePhone || '',
      address: patient.address || '',
      occupation: patient.occupation || '',
      bloodGroup: patient.bloodGroup || 'Unknown'
    });
    setIsEditModalOpen(true);
  };

  const handleUpdatePatient = async (e) => {
    e.preventDefault();
    try {
      await patientService.updatePatient(selectedPatient._id, editFormData);
      toast.success('Patient information updated successfully!');
      setIsEditModalOpen(false);
      fetchPatients(searchTerm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update patient');
    }
  };

  const columns = [
    {
      header: 'Patient ID',
      accessor: 'patientId',
      render: (row) => <span className="font-bold text-ayurveda-700">{row.patientId}</span>
    },
    { header: 'Full Name', accessor: 'fullName' },
    {
      header: 'Phone / Alt',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Phone className="w-3.5 h-3.5 text-slate-400" />
          <span>{row.phone}</span>
        </div>
      )
    },
    { header: 'NIC', accessor: 'nic', render: (row) => row.nic || '-' },
    { header: 'Gender / Age', render: (row) => `${row.gender} ${row.age ? `(${row.age} yrs)` : ''}` },
    {
      header: 'Blood Group',
      render: (row) => <Badge variant="ayurveda">{row.bloodGroup}</Badge>
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          {canViewProfile && (
            <Link to={`/doctor/patient/${row._id}`}>
              <Button size="sm" variant="primary" icon={FileText}>
                View Profile
              </Button>
            </Link>
          )}
          {canEditPatient && (
            <Button size="sm" variant="secondary" onClick={() => handleEditClick(row)} icon={Edit}>
              Edit
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Patient Directory</h2>
          <p className="text-xs text-slate-500">Manage patient records and information</p>
        </div>
        {user?.role === 'receptionist' && (
          <Link to="/receptionist/register">
            <Button icon={UserPlus}>Register New Patient</Button>
          </Link>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          onClear={() => setSearchTerm('')}
          placeholder="Search by Telephone, Patient ID, NIC, or Name..."
        />
      </div>

      {/* Table */}
      <Table columns={columns} data={patients} isLoading={loading} emptyMessage="No patient records found." />

      {/* Edit Patient Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Patient: ${selectedPatient?.patientId}`}
      >
        <form onSubmit={handleUpdatePatient} className="space-y-4">
          <Input
            label="Full Name"
            value={editFormData.fullName || ''}
            onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Telephone"
              value={editFormData.phone || ''}
              onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
              required
            />
            <Input
              label="Alternate Phone"
              value={editFormData.alternatePhone || ''}
              onChange={(e) => setEditFormData({ ...editFormData, alternatePhone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="NIC"
              value={editFormData.nic || ''}
              onChange={(e) => setEditFormData({ ...editFormData, nic: e.target.value })}
            />
            <Input
              label="Blood Group"
              type="select"
              value={editFormData.bloodGroup || 'Unknown'}
              onChange={(e) => setEditFormData({ ...editFormData, bloodGroup: e.target.value })}
              options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']}
            />
          </div>
          <Input
            label="Address"
            type="textarea"
            value={editFormData.address || ''}
            onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientList;
