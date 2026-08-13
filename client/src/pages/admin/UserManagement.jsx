import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { UserPlus, Edit, Power, Shield } from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor',
    phone: ''
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getUsers();
      setUsers(res.data || []);
    } catch (err) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenCreateModal = () => {
    setIsEdit(false);
    setSelectedUserId(null);
    setFormData({ name: '', email: '', password: '', role: 'doctor', phone: '' });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setIsEdit(true);
    setSelectedUserId(user._id);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      phone: user.phone || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await userService.updateUser(selectedUserId, formData);
        toast.success('User account updated successfully');
      } else {
        if (!formData.password) {
          toast.error('Password is required for new users');
          return;
        }
        await userService.createUser(formData);
        toast.success('New user account created successfully');
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleToggleStatus = async (user) => {
    if (window.confirm(`Are you sure you want to ${user.isActive ? 'deactivate' : 'activate'} ${user.name}?`)) {
      try {
        await userService.deleteUser(user._id);
        toast.success(`User account status updated`);
        fetchUsers();
      } catch (err) {
        toast.error('Failed to update status');
      }
    }
  };

  const handleApprove = async (user) => {
    if (window.confirm(`Approve ${user.name} so they can sign in?`)) {
      try {
        await userService.approveUser(user._id);
        toast.success('User approved successfully');
        fetchUsers();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to approve user');
      }
    }
  };

  const columns = [
    { header: 'Name', accessor: 'name', render: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone', accessor: 'phone', render: (row) => row.phone || '-' },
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
      render: (row) => {
        const status = String(row.status || (row.isActive ? 'Active' : 'Inactive')).toLowerCase();
        const variant =
          status.includes('pending') ? 'warning' : status.includes('inactive') ? 'danger' : row.isActive ? 'success' : 'info';

        return <Badge variant={variant}>{row.status || (row.isActive ? 'Active' : 'Inactive')}</Badge>;
      }
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => handleOpenEditModal(row)} icon={Edit}>
            Edit
          </Button>
          {String(row.status || '').toLowerCase().includes('pending') && !row.isActive ? (
            <Button size="sm" variant="success" onClick={() => handleApprove(row)} icon={Shield}>
              Approve
            </Button>
          ) : (
            <Button
              size="sm"
              variant={row.isActive ? 'danger' : 'outline'}
              onClick={() => handleToggleStatus(row)}
              icon={Power}
            >
              {row.isActive ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">User Staff Management</h2>
          <p className="text-xs text-slate-500">Add, edit, approve, or deactivate clinic staff accounts</p>
        </div>
        <Button icon={UserPlus} onClick={handleOpenCreateModal}>
          Create New Staff Account
        </Button>
      </div>

      <Table columns={columns} data={users} isLoading={loading} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEdit ? 'Edit Staff Account' : 'Create New Staff Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name *"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Dr. K. Perera"
            required
          />
          <Input
            label="Email Address *"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="name@muthumuni.com"
            required
          />
          <Input
            label="Telephone Number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="e.g. 0771234567"
          />
          <Input
            label="System Role *"
            type="select"
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          options={[
            { label: 'System Admin', value: 'admin' },
            { label: 'Doctor (Physician)', value: 'doctor' },
            { label: 'Therapist', value: 'therapist' },
            { label: 'Ayurvedic Intern', value: 'intern' },
            { label: 'Receptionist (Front Desk)', value: 'receptionist' }
          ]}
          required
        />
          <Input
            label={isEdit ? 'New Password (Leave blank to keep unchanged)' : 'Password *'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required={!isEdit}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? 'Update Account' : 'Create Account'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserManagement;
