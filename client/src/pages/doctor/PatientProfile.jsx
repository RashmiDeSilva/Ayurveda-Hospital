import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { patientService } from '../../services/patientService';
import { reportService } from '../../services/reportService';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import {
  User,
  Phone,
  FileText,
  Stethoscope,
  Activity,
  Plus,
  Upload,
  Printer,
  Trash2,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Eye,
  CheckCircle,
  Leaf,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Send
} from 'lucide-react';

const PatientProfile = () => {
  const { id: patientId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Counselling State
  const [counsellingMessages, setCounsellingMessages] = useState([
    { sender: 'patient', text: 'Hello Doctor, I am feeling a bit better after the first treatment, but my joints are still stiff in the morning.', time: '08:45 AM' },
    { sender: 'doctor', text: 'Good morning. Continue Mahanarayana oil massage daily. Avoid cold foods.', time: '08:47 AM' }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  // Modal States
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [isBloodModalOpen, setIsBloodModalOpen] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isMedicalEditModalOpen, setIsMedicalEditModalOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  // Form States
  const [conditionForm, setConditionForm] = useState({
    conditionName: '',
    diagnosedDate: '',
    status: 'Active',
    notes: ''
  });

  const [bloodForm, setBloodForm] = useState({
    reportName: '',
    labName: '',
    reportDate: '',
    remarks: '',
    file: null
  });

  const [scanForm, setScanForm] = useState({
    scanType: 'X-ray',
    hospital: '',
    scanDate: '',
    remarks: '',
    file: null
  });

  const [medicalEditForm, setMedicalEditForm] = useState({
    bloodGroup: 'Unknown',
    allergies: '',
    currentMedications: '',
    height: '',
    weight: ''
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await patientService.getFullProfile(patientId);
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load patient medical profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [patientId]);

  // Handle Add Condition
  const handleAddCondition = async (e) => {
    e.preventDefault();
    try {
      await patientService.addMedicalCondition(patientId, conditionForm);
      toast.success('Medical condition added');
      setIsConditionModalOpen(false);
      setConditionForm({ conditionName: '', diagnosedDate: '', status: 'Active', notes: '' });
      fetchProfile();
    } catch (err) {
      toast.error('Failed to add medical condition');
    }
  };

  // Handle Upload Blood Report
  const handleUploadBlood = async (e) => {
    e.preventDefault();
    if (!bloodForm.file || !bloodForm.reportName) {
      toast.error('Report name and file are required');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('patientId', patientId);
      formData.append('reportName', bloodForm.reportName);
      formData.append('labName', bloodForm.labName);
      formData.append('reportDate', bloodForm.reportDate);
      formData.append('remarks', bloodForm.remarks);
      formData.append('file', bloodForm.file);

      await reportService.uploadBloodReport(formData);
      toast.success('Blood report uploaded successfully');
      setIsBloodModalOpen(false);
      setBloodForm({ reportName: '', labName: '', reportDate: '', remarks: '', file: null });
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  // Handle Upload Scan Report
  const handleUploadScan = async (e) => {
    e.preventDefault();
    if (!scanForm.file || !scanForm.scanType) {
      toast.error('Scan type and file are required');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('patientId', patientId);
      formData.append('scanType', scanForm.scanType);
      formData.append('hospital', scanForm.hospital);
      formData.append('scanDate', scanForm.scanDate);
      formData.append('remarks', scanForm.remarks);
      formData.append('file', scanForm.file);

      await reportService.uploadScanReport(formData);
      toast.success('Scan report uploaded successfully');
      setIsScanModalOpen(false);
      setScanForm({ scanType: 'X-ray', hospital: '', scanDate: '', remarks: '', file: null });
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleDeleteBlood = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await reportService.deleteBloodReport(reportId);
        toast.success('Report deleted');
        fetchProfile();
      } catch (err) {
        toast.error('Failed to delete report');
      }
    }
  };

  const handleDeleteScan = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await reportService.deleteScanReport(reportId);
        toast.success('Report deleted');
        fetchProfile();
      } catch (err) {
        toast.error('Failed to delete report');
      }
    }
  };

  const handlePrintPrescription = (pres) => {
    setSelectedPrescription(pres);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="w-10 h-10 border-4 border-ayurveda-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm font-medium text-slate-600">Retrieving patient medical records...</p>
      </div>
    );
  }

  const { patient, medicalHistory, allergies, visits, prescriptions, bloodReports, scanReports } = data;

  const handleOpenMedicalEdit = () => {
    setMedicalEditForm({
      bloodGroup: patient.bloodGroup || 'Unknown',
      allergies: (patient.allergies || []).join(', '),
      currentMedications: (patient.currentMedications || []).join(', '),
      height: patient.height || '',
      weight: patient.weight || ''
    });
    setIsMedicalEditModalOpen(true);
  };

  const handleSaveMedicalEdit = async (e) => {
    e.preventDefault();
    try {
      await patientService.updatePatientMedical(patientId, medicalEditForm);
      toast.success('Medical details updated successfully');
      setIsMedicalEditModalOpen(false);
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update medical details');
    }
  };

  const tabList = [
    { id: 'overview', label: 'Overview & History', icon: User },
    { id: 'visits', label: 'Clinic Visits', icon: Stethoscope, badge: visits.length },
    { id: 'blood', label: 'Blood Reports', icon: Activity, badge: bloodReports.length },
    { id: 'scan', label: 'Scan Reports', icon: FileSpreadsheet, badge: scanReports.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText, badge: prescriptions.length },
    { id: 'counselling', label: 'Online Counseling', icon: Video }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Patient Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-ayurveda-100 text-ayurveda-800 flex items-center justify-center text-2xl font-black border border-ayurveda-200 shadow-inner">
            {patient.fullName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-2.5 py-0.5 rounded bg-ayurveda-700 text-white tracking-wide">
                {patient.patientId}
              </span>
              <Badge variant="ayurveda">Blood: {patient.bloodGroup}</Badge>
              <span className="text-xs font-semibold text-slate-500">
                {patient.gender} • {patient.age ? `${patient.age} yrs` : ''}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{patient.fullName}</h1>
            <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" /> Tel: {patient.phone}{' '}
              {patient.alternatePhone && `(Alt: ${patient.alternatePhone})`} • NIC: {patient.nic || 'N/A'}
            </p>
          </div>
        </div>

        {/* Action Buttons for Doctor */}
        <div className="flex flex-wrap gap-2">
          <Link to={`/doctor/patient/${patient._id}/add-visit`}>
            <Button icon={Plus}>Add New Visit</Button>
          </Link>
          <Button variant="outline" icon={Leaf} onClick={handleOpenMedicalEdit}>
            Edit Medical Details
          </Button>
          <Button variant="outline" icon={Upload} onClick={() => setIsBloodModalOpen(true)}>
            Upload Blood Report
          </Button>
          <Button variant="outline" icon={Upload} onClick={() => setIsScanModalOpen(true)}>
            Upload Scan Report
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabList} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: OVERVIEW & MEDICAL HISTORY */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Personal Information & Emergency Contact */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">
                Personal Information
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">Date of Birth:</span>{' '}
                  <span className="font-semibold text-slate-800">
                    {patient.dob ? new Date(patient.dob).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Occupation:</span>{' '}
                  <span className="font-semibold text-slate-800">{patient.occupation || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Address:</span>{' '}
                  <span className="font-semibold text-slate-800">{patient.address || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Registered Date:</span>{' '}
                  <span className="font-semibold text-slate-800">
                    {new Date(patient.registeredDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">
                Emergency Contact
              </h3>
              {patient.emergencyContact?.name ? (
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-800">{patient.emergencyContact.name}</p>
                  <p className="text-slate-600">Relation: {patient.emergencyContact.relationship || 'N/A'}</p>
                  <p className="text-slate-600">Phone: {patient.emergencyContact.phone}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No emergency contact provided.</p>
              )}
            </div>

            {/* Allergies Card */}
            <div className="bg-rose-50/60 p-5 rounded-2xl border border-rose-200 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-xs">
                <AlertCircle className="w-4 h-4" />
                <span>Known Allergies</span>
              </div>
              {allergies && allergies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {allergies.map((all, i) => (
                    <span key={i} className="px-2.5 py-1 bg-white text-rose-700 font-bold rounded-lg border border-rose-200 text-xs">
                      {all}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-rose-600/80">No known allergies reported.</p>
              )}
            </div>
          </div>

          {/* Right Column: Existing Medical Conditions / Past Illnesses */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Medical Conditions & Chronic Illnesses</h3>
                  <p className="text-xs text-slate-500">Recorded conditions (e.g. Diabetes, Arthritis, Hypertension)</p>
                </div>
                <Button size="sm" icon={Plus} onClick={() => setIsConditionModalOpen(true)}>
                  Add Condition
                </Button>
              </div>

              {medicalHistory && medicalHistory.length > 0 ? (
                <div className="space-y-3">
                  {medicalHistory.map((cond, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{cond.conditionName}</span>
                          <Badge
                            variant={
                              cond.status === 'Active'
                                ? 'danger'
                                : cond.status === 'Managed'
                                ? 'warning'
                                : 'success'
                            }
                          >
                            {cond.status}
                          </Badge>
                        </div>
                        {cond.diagnosedDate && (
                          <p className="text-xs text-slate-500">
                            Diagnosed Date:{' '}
                            {new Date(cond.diagnosedDate).toLocaleDateString('en-US', {
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        )}
                        {cond.notes && <p className="text-xs text-slate-600 mt-1 italic">{cond.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  No previous medical conditions recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLINIC VISITS */}
      {activeTab === 'visits' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">Clinic Visit Timeline ({visits.length})</h3>
            <Link to={`/doctor/patient/${patient._id}/add-visit`}>
              <Button icon={Plus}>Add Visit Record</Button>
            </Link>
          </div>

          {visits.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No clinic visits recorded yet. Click 'Add Visit Record' above to document the first visit.
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((visit) => (
                <div
                  key={visit._id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-ayurveda-100 text-ayurveda-700">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-sm">
                          Visit Date:{' '}
                          {new Date(visit.visitDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                        <p className="text-xs text-slate-500">Doctor: {visit.doctorName || 'Assigned Doctor'}</p>
                      </div>
                    </div>
                    {visit.followUpDate && (
                      <Badge variant="warning">
                        Follow-up: {new Date(visit.followUpDate).toLocaleDateString()}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Symptoms:</span>
                      <div className="flex flex-wrap gap-1">
                        {visit.symptoms?.map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Diagnosis:</span>
                      <p className="text-slate-800 font-semibold bg-ayurveda-50 p-2 rounded border border-ayurveda-200">
                        {visit.diagnosis}
                      </p>
                    </div>
                  </div>

                  {visit.treatment && (
                    <div className="text-xs">
                      <span className="font-bold text-slate-700 block mb-1">Ayurvedic Treatment Plan:</span>
                      <p className="text-slate-700">{visit.treatment}</p>
                    </div>
                  )}

                  {visit.medicines && visit.medicines.length > 0 && (
                    <div className="text-xs space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="font-bold text-slate-700">Prescribed Medicines:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {visit.medicines.map((m, idx) => (
                          <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-200">
                            <span className="font-bold text-ayurveda-800">{m.name || m.medicineName}</span> —{' '}
                            {m.dosage} ({m.frequency})
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BLOOD REPORTS */}
      {activeTab === 'blood' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">Blood Test Reports ({bloodReports.length})</h3>
            <Button icon={Upload} onClick={() => setIsBloodModalOpen(true)}>
              Upload Blood Report
            </Button>
          </div>

          {bloodReports.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No blood test reports uploaded yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bloodReports.map((rep) => (
                <div key={rep._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{rep.reportName}</h4>
                      <p className="text-xs text-slate-500">Lab: {rep.labName || 'N/A'}</p>
                      <p className="text-xs text-slate-400">
                        Date: {new Date(rep.reportDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteBlood(rep._id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {rep.remarks && <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded">{rep.remarks}</p>}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={rep.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-ayurveda-600 hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View / Download File
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SCAN REPORTS */}
      {activeTab === 'scan' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">Imaging & Scan Reports ({scanReports.length})</h3>
            <Button icon={Upload} onClick={() => setIsScanModalOpen(true)}>
              Upload Scan Report
            </Button>
          </div>

          {scanReports.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No scan reports uploaded yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scanReports.map((rep) => (
                <div key={rep._id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="ayurveda">{rep.scanType}</Badge>
                        <span className="text-xs text-slate-500">{rep.hospital || 'Hospital'}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Date: {new Date(rep.scanDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteScan(rep._id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {rep.remarks && <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded">{rep.remarks}</p>}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={rep.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-ayurveda-600 hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View / Download Scan
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PRESCRIPTIONS & PRINT */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm">Issued Prescriptions ({prescriptions.length})</h3>
          </div>

          {prescriptions.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No prescriptions issued yet. Add a visit to generate prescriptions.
            </div>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((pres) => (
                <div key={pres._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <p className="font-bold text-slate-800 text-sm">
                        Prescription Date: {new Date(pres.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-slate-500">Doctor: {pres.doctorName || 'Assigned Doctor'}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={Printer}
                      onClick={() => handlePrintPrescription(pres)}
                    >
                      Print PDF
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-700">Medicines:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pres.medicines.map((m, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                          <p className="font-bold text-ayurveda-900">{m.medicineName}</p>
                          <p className="text-slate-600">Dosage: {m.dosage}</p>
                          <p className="text-slate-500">
                            {m.frequency} • {m.duration}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: ONLINE COUNSELLING */}
      {activeTab === 'counselling' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Mock Video Stream (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col justify-between h-[450px]">
            {/* Top Bar info */}
            <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Live Video Session</span>
              </div>
              <Badge variant="ayurveda">Patient: {patient.fullName}</Badge>
            </div>

            {/* Main Video Stream container */}
            <div className="flex-1 flex items-center justify-center relative bg-slate-950">
              {!isCameraOff ? (
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                  {/* Styled avatar / mockup patient live screen */}
                  <div className="text-center space-y-4">
                    <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-slate-700 mx-auto flex items-center justify-center text-3xl font-extrabold text-slate-400">
                      {patient.fullName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-300">{patient.fullName}</p>
                      <p className="text-xs text-slate-500">Video consultation connected...</p>
                    </div>
                  </div>
                  {/* Doctor Thumbnail */}
                  <div className="absolute bottom-4 right-4 w-32 h-24 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shadow-lg">
                    <div className="text-center">
                      <div className="w-8 h-8 rounded-full bg-ayurveda-600 mx-auto flex items-center justify-center text-[10px] font-bold text-white">
                        Dr
                      </div>
                      <p className="text-[9px] text-slate-400 mt-1">You (Doctor)</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-slate-500 text-xs flex flex-col items-center gap-2">
                  <VideoOff className="w-10 h-10" />
                  <p>Webcam stream paused</p>
                </div>
              )}
            </div>

            {/* Video Controls footer */}
            <div className="bg-slate-950/80 p-4 border-t border-slate-800/80 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsVideoMuted(!isVideoMuted)}
                className={`p-3 rounded-full transition shadow-md ${
                  isVideoMuted ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
                title={isVideoMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isVideoMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsCameraOff(!isCameraOff)}
                className={`p-3 rounded-full transition shadow-md ${
                  isCameraOff ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
                title={isCameraOff ? 'Start Video' : 'Stop Video'}
              >
                {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
              </button>

              <div className="h-6 w-px bg-slate-800 mx-2"></div>

              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  toast.success('Consultation session ended.');
                  setActiveTab('overview');
                }}
              >
                End Call
              </Button>
            </div>
          </div>

          {/* Right Column: Chat Messenger (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[450px]">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Patient Chat Messenger</span>
              <Badge variant="success">Online</Badge>
            </div>

            {/* Chat message logs */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30 text-xs">
              {counsellingMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === 'doctor' ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <div
                    className={`p-2.5 rounded-2xl shadow-sm ${
                      msg.sender === 'doctor'
                        ? 'bg-ayurveda-600 text-white rounded-tr-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Chat Input form */}
            <div className="p-3 border-t border-slate-100 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newMessage.trim()) return;

                  const nowStr = new Date().toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                  });

                  // Append Doctor message
                  const updatedMsgs = [...counsellingMessages, { sender: 'doctor', text: newMessage, time: nowStr }];
                  setCounsellingMessages(updatedMsgs);
                  setNewMessage('');

                  // Trigger simulated patient reply
                  setTimeout(() => {
                    setCounsellingMessages((prev) => [
                      ...prev,
                      {
                        sender: 'patient',
                        text: 'Thank you for the advice, doctor. I will continue the treatments and keep you updated.',
                        time: new Date().toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })
                      }
                    ]);
                  }, 1500);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a counseling advice..."
                  className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-ayurveda-500 focus:bg-white transition"
                />
                <button
                  type="submit"
                  className="p-2.5 bg-ayurveda-600 hover:bg-ayurveda-700 text-white rounded-xl transition shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isMedicalEditModalOpen}
        onClose={() => setIsMedicalEditModalOpen(false)}
        title="Edit Medical Details"
      >
        <form onSubmit={handleSaveMedicalEdit} className="space-y-4">
          <Input
            label="Blood Group"
            type="select"
            value={medicalEditForm.bloodGroup}
            onChange={(e) => setMedicalEditForm({ ...medicalEditForm, bloodGroup: e.target.value })}
            options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']}
          />
          <Input
            label="Allergies"
            type="textarea"
            value={medicalEditForm.allergies}
            onChange={(e) => setMedicalEditForm({ ...medicalEditForm, allergies: e.target.value })}
            placeholder="Comma-separated allergies"
          />
          <Input
            label="Current Medications"
            type="textarea"
            value={medicalEditForm.currentMedications}
            onChange={(e) => setMedicalEditForm({ ...medicalEditForm, currentMedications: e.target.value })}
            placeholder="Comma-separated medicines"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Height"
              value={medicalEditForm.height}
              onChange={(e) => setMedicalEditForm({ ...medicalEditForm, height: e.target.value })}
              placeholder="e.g. 170 cm"
            />
            <Input
              label="Weight"
              value={medicalEditForm.weight}
              onChange={(e) => setMedicalEditForm({ ...medicalEditForm, weight: e.target.value })}
              placeholder="e.g. 68 kg"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsMedicalEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Medical Details</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 1: ADD MEDICAL CONDITION */}
      <Modal
        isOpen={isConditionModalOpen}
        onClose={() => setIsConditionModalOpen(false)}
        title="Add Medical Condition / Illness"
      >
        <form onSubmit={handleAddCondition} className="space-y-4">
          <Input
            label="Condition Name *"
            value={conditionForm.conditionName}
            onChange={(e) => setConditionForm({ ...conditionForm, conditionName: e.target.value })}
            placeholder="e.g. Diabetes, Arthritis, Asthma"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Diagnosed Date"
              type="date"
              value={conditionForm.diagnosedDate}
              onChange={(e) => setConditionForm({ ...conditionForm, diagnosedDate: e.target.value })}
            />
            <Input
              label="Current Status"
              type="select"
              value={conditionForm.status}
              onChange={(e) => setConditionForm({ ...conditionForm, status: e.target.value })}
              options={['Active', 'Managed', 'Resolved']}
            />
          </div>
          <Input
            label="Doctor Remarks / Notes"
            type="textarea"
            value={conditionForm.notes}
            onChange={(e) => setConditionForm({ ...conditionForm, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsConditionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Condition</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: UPLOAD BLOOD REPORT */}
      <Modal
        isOpen={isBloodModalOpen}
        onClose={() => setIsBloodModalOpen(false)}
        title="Upload Blood Test Report"
      >
        <form onSubmit={handleUploadBlood} className="space-y-4">
          <Input
            label="Report Name *"
            value={bloodForm.reportName}
            onChange={(e) => setBloodForm({ ...bloodForm, reportName: e.target.value })}
            placeholder="e.g. Full Blood Count (FBC), Lipid Profile"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Laboratory Name"
              value={bloodForm.labName}
              onChange={(e) => setBloodForm({ ...bloodForm, labName: e.target.value })}
              placeholder="e.g. Asiri Labs"
            />
            <Input
              label="Test Date"
              type="date"
              value={bloodForm.reportDate}
              onChange={(e) => setBloodForm({ ...bloodForm, reportDate: e.target.value })}
            />
          </div>
          <Input
            label="Select Report File (PDF/Image) *"
            type="file"
            onChange={(e) => setBloodForm({ ...bloodForm, file: e.target.files[0] })}
            required
          />
          <Input
            label="Doctor Remarks"
            type="textarea"
            value={bloodForm.remarks}
            onChange={(e) => setBloodForm({ ...bloodForm, remarks: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsBloodModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Upload Report</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: UPLOAD SCAN REPORT */}
      <Modal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        title="Upload Scan / Imaging Report"
      >
        <form onSubmit={handleUploadScan} className="space-y-4">
          <Input
            label="Scan Type *"
            type="select"
            value={scanForm.scanType}
            onChange={(e) => setScanForm({ ...scanForm, scanType: e.target.value })}
            options={['X-ray', 'MRI', 'CT Scan', 'Ultrasound', 'ECG', 'Other']}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Hospital / Imaging Center"
              value={scanForm.hospital}
              onChange={(e) => setScanForm({ ...scanForm, hospital: e.target.value })}
              placeholder="e.g. Nawaloka Hospital"
            />
            <Input
              label="Scan Date"
              type="date"
              value={scanForm.scanDate}
              onChange={(e) => setScanForm({ ...scanForm, scanDate: e.target.value })}
            />
          </div>
          <Input
            label="Select Scan File (PDF/Image) *"
            type="file"
            onChange={(e) => setScanForm({ ...scanForm, file: e.target.files[0] })}
            required
          />
          <Input
            label="Doctor Remarks"
            type="textarea"
            value={scanForm.remarks}
            onChange={(e) => setScanForm({ ...scanForm, remarks: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsScanModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Upload Scan</Button>
          </div>
        </form>
      </Modal>

      {/* HIDDEN PRINTABLE PRESCRIPTION CONTAINER FOR WINDOW.PRINT */}
      {selectedPrescription && (
        <div id="printable-prescription" className="p-8 hidden print:block bg-white">
          <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
            <h1 className="text-2xl font-bold text-slate-900">MUTHUMUNI AYURVEDA SUWA MADURA</h1>
            <p className="text-sm text-slate-600">Ayurvedic Medical Center & Holistic Wellness</p>
            <p className="text-xs text-slate-500">Official Patient Medical Prescription</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs mb-6 border-b border-slate-200 pb-4">
            <div>
              <p>
                <strong>Patient Name:</strong> {patient.fullName}
              </p>
              <p>
                <strong>Patient ID:</strong> {patient.patientId}
              </p>
              <p>
                <strong>Telephone:</strong> {patient.phone}
              </p>
            </div>
            <div>
              <p>
                <strong>Date:</strong> {new Date(selectedPrescription.createdAt).toLocaleDateString()}
              </p>
              <p>
                <strong>Attending Doctor:</strong> {selectedPrescription.doctorName || 'Assigned Doctor'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-900 uppercase">Rx - Prescribed Medicines</h3>
            <table className="w-full text-xs text-left border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2">Medicine Name</th>
                  <th className="border border-slate-300 p-2">Dosage</th>
                  <th className="border border-slate-300 p-2">Frequency</th>
                  <th className="border border-slate-300 p-2">Duration</th>
                </tr>
              </thead>
              <tbody>
                {selectedPrescription.medicines.map((m, idx) => (
                  <tr key={idx}>
                    <td className="border border-slate-300 p-2 font-bold">{m.medicineName}</td>
                    <td className="border border-slate-300 p-2">{m.dosage}</td>
                    <td className="border border-slate-300 p-2">{m.frequency}</td>
                    <td className="border border-slate-300 p-2">{m.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedPrescription.generalInstructions && (
            <div className="mt-6 text-xs border-t border-slate-200 pt-4">
              <strong>Dietary & Lifestyle Instructions:</strong>
              <p>{selectedPrescription.generalInstructions}</p>
            </div>
          )}

          <div className="mt-16 text-right text-xs pt-8 border-t border-slate-300">
            <p className="font-bold">Doctor Signature</p>
            <p className="text-slate-500">MUTHUMUNI AYURVEDA SUWA MADURA</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
