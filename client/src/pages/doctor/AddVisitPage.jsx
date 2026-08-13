import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import { visitService } from '../../services/visitService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { Stethoscope, Plus, Trash2, CheckCircle2, ArrowLeft } from 'lucide-react';

const AddVisitPage = () => {
  const { id: patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [visitData, setVisitData] = useState({
    symptoms: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    followUpDate: ''
  });

  const [medicines, setMedicines] = useState([]);
  const [newMed, setNewMed] = useState({
    medicineName: '',
    dosage: '',
    frequency: 'Twice daily after meals',
    duration: '7 days',
    instructions: ''
  });

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);
        const res = await patientService.getPatient(patientId);
        setPatient(res.data);
      } catch (err) {
        toast.error('Failed to load patient info');
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [patientId]);

  const handleAddMedicine = () => {
    if (!newMed.medicineName.trim() || !newMed.dosage.trim()) {
      toast.error('Medicine name and dosage are required');
      return;
    }
    setMedicines([...medicines, newMed]);
    setNewMed({
      medicineName: '',
      dosage: '',
      frequency: 'Twice daily after meals',
      duration: '7 days',
      instructions: ''
    });
  };

  const handleRemoveMedicine = (idx) => {
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!visitData.diagnosis.trim()) {
      toast.error('Diagnosis is required');
      return;
    }

    try {
      setSubmitting(true);
      await visitService.createVisit({
        patientId,
        symptoms: visitData.symptoms ? visitData.symptoms.split(',').map((s) => s.trim()) : [],
        diagnosis: visitData.diagnosis,
        treatment: visitData.treatment,
        notes: visitData.notes,
        followUpDate: visitData.followUpDate || undefined,
        medicines
      });

      toast.success('Medical visit and prescription saved successfully!');
      navigate(`/doctor/patient/${patientId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add visit record');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading patient file...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/doctor/patient/${patientId}`)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Patient Profile
        </button>
      </div>

      {/* Patient Mini Summary Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-ayurveda-700">{patient?.patientId}</span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
              {patient?.gender} {patient?.age ? `(${patient.age} yrs)` : ''}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-800 mt-1">{patient?.fullName}</h2>
          <p className="text-xs text-slate-500">Tel: {patient?.phone} • Blood Group: {patient?.bloodGroup}</p>
        </div>
      </div>

      {/* Visit Form Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-3 rounded-xl bg-ayurveda-100 text-ayurveda-700">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">Add New Medical Visit</h3>
            <p className="text-xs text-slate-500">Document symptoms, diagnosis, treatment, and prescription</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Presenting Symptoms (Comma Separated)"
              value={visitData.symptoms}
              onChange={(e) => setVisitData({ ...visitData, symptoms: e.target.value })}
              placeholder="e.g. Joint pain, Morning stiffness, Gastric distress"
            />

            <Input
              label="Diagnosis *"
              type="textarea"
              rows={2}
              value={visitData.diagnosis}
              onChange={(e) => setVisitData({ ...visitData, diagnosis: e.target.value })}
              placeholder="e.g. Amavata (Ayurvedic Osteoarthritis), Vata imbalance"
              required
            />

            <Input
              label="Ayurvedic Treatment Plan & Procedures"
              type="textarea"
              rows={2}
              value={visitData.treatment}
              onChange={(e) => setVisitData({ ...visitData, treatment: e.target.value })}
              placeholder="e.g. Abhyanga massage with Mahanarayana oil, Herbal steam bath"
            />
          </div>

          {/* Inline Medicines Prescription Section */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Prescribed Medicines (Ayurvedic Pharmacopeia)
            </h4>

            {/* Input Row for Medicine */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
              <Input
                label="Medicine Name"
                placeholder="e.g. Yogaraja Guggulu"
                value={newMed.medicineName}
                onChange={(e) => setNewMed({ ...newMed, medicineName: e.target.value })}
                className="md:col-span-2"
              />
              <Input
                label="Dosage"
                placeholder="e.g. 2 tablets"
                value={newMed.dosage}
                onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
              />
              <Input
                label="Frequency"
                placeholder="e.g. Twice daily"
                value={newMed.frequency}
                onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
              />
              <Button type="button" variant="secondary" onClick={handleAddMedicine} icon={Plus}>
                Add Medicine
              </Button>
            </div>

            {/* Added Medicines List */}
            {medicines.length > 0 && (
              <div className="space-y-2 pt-2">
                {medicines.map((med, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 text-xs shadow-sm"
                  >
                    <div>
                      <span className="font-bold text-ayurveda-800">{med.medicineName}</span> —{' '}
                      <span className="font-medium text-slate-700">{med.dosage}</span> ({med.frequency} for{' '}
                      {med.duration})
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMedicine(idx)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Doctor Notes & Dietary Instructions (Pathya/Apathya)"
              type="textarea"
              rows={2}
              value={visitData.notes}
              onChange={(e) => setVisitData({ ...visitData, notes: e.target.value })}
              placeholder="e.g. Avoid cold foods, drink warm ginger tea"
            />
            <Input
              label="Recommended Follow-up Date"
              type="date"
              value={visitData.followUpDate}
              onChange={(e) => setVisitData({ ...visitData, followUpDate: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="secondary"
              onClick={() => navigate(`/doctor/patient/${patientId}`)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting} icon={CheckCircle2}>
              Save Visit & Prescription
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVisitPage;
