import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import { publicService } from '../../services/publicService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { UserPlus, Plus, Trash2, CheckCircle2 } from 'lucide-react';

const todayValue = new Date().toISOString().split('T')[0];
const yesterdayValue = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const RegisterPatient = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    patientId: 'PT-0001',
    fullName: '',
    nic: '',
    dob: '',
    gender: 'Male',
    phone: '',
    alternatePhone: '',
    address: '',
    occupation: '',
    bloodGroup: 'Unknown',
    height: '',
    weight: '',
    allergies: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelationship: '',
    registeredBy: 'Patient (Self)'
  });

  const [medicalConditions, setMedicalConditions] = useState([]);
  const [newCondition, setNewCondition] = useState({ conditionName: '', diagnosedDate: '', status: 'Active', notes: '' });

  // Fetch auto-generated system Patient ID
  useEffect(() => {
    const fetchSystemPatientId = async () => {
      try {
        const res = await publicService.getRegistrationIds();
        if (res?.data?.patient?.patientId) {
          setFormData((prev) => ({ ...prev, patientId: res.data.patient.patientId }));
        }
      } catch (err) {
        console.error('Failed to fetch system patient ID:', err);
      }
    };

    fetchSystemPatientId();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddCondition = () => {
    if (!newCondition.conditionName.trim()) return;
    setMedicalConditions([...medicalConditions, newCondition]);
    setNewCondition({ conditionName: '', diagnosedDate: '', status: 'Active', notes: '' });
  };

  const handleRemoveCondition = (index) => {
    setMedicalConditions(medicalConditions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.dob && formData.dob >= todayValue) {
      toast.error('Date of Birth must be a date before today.');
      return;
    }

    if (!formData.fullName || !formData.phone) {
      toast.error('Full Name and Telephone Number are required.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        patientId: formData.patientId,
        fullName: formData.fullName,
        nic: formData.nic,
        dob: formData.dob || undefined,
        gender: formData.gender,
        phone: formData.phone,
        alternatePhone: formData.alternatePhone,
        address: formData.address,
        occupation: formData.occupation,
        bloodGroup: formData.bloodGroup,
        height: formData.height,
        weight: formData.weight,
        registeredBy: formData.registeredBy,
        allergies: formData.allergies ? formData.allergies.split(',').map((s) => s.trim()) : [],
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
          relationship: formData.emergencyRelationship
        },
        medicalConditions
      };

      const res = await patientService.registerPatient(payload);
      toast.success(`Patient Registered Successfully! ID: ${res.data.patientId}`);
      navigate('/receptionist/patients');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-3 rounded-xl bg-ayurveda-100 text-ayurveda-700">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Register New Patient</h2>
            <p className="text-xs text-slate-500">Fill in patient demographics and medical background</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basic Information */}
          <div>
            <h3 className="text-xs font-bold text-ayurveda-700 uppercase tracking-wider mb-4 border-b border-slate-100 pb-1">
              1. Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="System Patient ID"
                name="patientId"
                value={formData.patientId}
                readOnly
                disabled
              />
              <Input
                label="Registered By"
                type="select"
                name="registeredBy"
                value={formData.registeredBy}
                onChange={handleChange}
                options={['Patient (Self)', 'Guardian / Representative']}
                required
              />
              <Input
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. K. A. Suneth Perera"
                required
              />
              <Input
                label="NIC / National Identity Card"
                name="nic"
                value={formData.nic}
                onChange={handleChange}
                placeholder="e.g. 199012345678"
              />
              <Input
                label="Telephone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 0771234567"
                required
              />
              <Input
                label="Alternate Telephone"
                name="alternatePhone"
                value={formData.alternatePhone}
                onChange={handleChange}
                placeholder="e.g. 0112345678"
              />
              <Input
                label="Date of Birth"
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                max={yesterdayValue}
              />
              <Input
                label="Gender"
                type="select"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                options={['Male', 'Female', 'Other']}
                required
              />
              <Input
                label="Blood Group"
                type="select"
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']}
              />
              <Input
                label="Occupation"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="e.g. Teacher, Engineer"
              />
              <Input
                label="Height"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder="e.g. 5 ft 6 in"
              />
              <Input
                label="Weight"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="e.g. 68 kg"
              />
              <Input
                label="Full Address"
                type="textarea"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Residential Address"
                className="md:col-span-2"
              />
            </div>
          </div>

          {/* Section 2: Medical Details & Allergies */}
          <div>
            <h3 className="text-xs font-bold text-ayurveda-700 uppercase tracking-wider mb-4 border-b border-slate-100 pb-1">
              2. Medical Background & Allergies
            </h3>
            <div className="space-y-4">
              <Input
                label="Known Allergies (Comma Separated)"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="e.g. Penicillin, Dust, Seafood"
              />

              {/* Existing Conditions */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <p className="text-xs font-bold text-slate-700">Existing Medical Conditions (e.g. Diabetes, Asthma)</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <Input
                    placeholder="Condition Name"
                    value={newCondition.conditionName}
                    onChange={(e) => setNewCondition({ ...newCondition, conditionName: e.target.value })}
                  />
                  <Input
                    type="date"
                    value={newCondition.diagnosedDate}
                    onChange={(e) => setNewCondition({ ...newCondition, diagnosedDate: e.target.value })}
                  />
                  <Input
                    type="select"
                    value={newCondition.status}
                    onChange={(e) => setNewCondition({ ...newCondition, status: e.target.value })}
                    options={['Active', 'Managed', 'Resolved']}
                  />
                  <Button type="button" variant="secondary" onClick={handleAddCondition} icon={Plus}>
                    Add
                  </Button>
                </div>

                {medicalConditions.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {medicalConditions.map((cond, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{cond.conditionName}</span> •{' '}
                          <span className="text-slate-500">Status: {cond.status}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCondition(index)}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Emergency Contact */}
          <div>
            <h3 className="text-xs font-bold text-ayurveda-700 uppercase tracking-wider mb-4 border-b border-slate-100 pb-1">
              3. Emergency Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Contact Person Name"
                name="emergencyName"
                value={formData.emergencyName}
                onChange={handleChange}
                placeholder="e.g. Spouse / Relative Name"
              />
              <Input
                label="Contact Phone"
                name="emergencyPhone"
                value={formData.emergencyPhone}
                onChange={handleChange}
                placeholder="e.g. 0779998887"
              />
              <Input
                label="Relationship"
                name="emergencyRelationship"
                value={formData.emergencyRelationship}
                onChange={handleChange}
                placeholder="e.g. Spouse, Brother"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate('/receptionist/patients')}>
              Cancel
            </Button>
            <Button type="submit" isLoading={loading} icon={CheckCircle2}>
              Save & Register Patient
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPatient;
