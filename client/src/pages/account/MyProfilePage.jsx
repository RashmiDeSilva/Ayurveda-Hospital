import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Droplets,
  Heart,
  Shield,
  Activity,
  AlertTriangle,
  Pill,
  Ruler,
  Weight,
  Users,
  Briefcase,
  Hash,
  Edit3,
  Save,
  X,
  CheckCircle2,
  ChevronRight,
  Clock,
  BadgeCheck,
  LogOut,
  Lock,
  Building2,
  Globe2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { patientService } from '../../services/patientService';
import Button from '../../components/common/Button';

/* ─── helpers ──────────────────────────────────────────────────── */
const fmt = (v) => (v && String(v).trim() ? v : null);
const fmtDate = (v) => {
  if (!v) return null;
  try {
    return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return v;
  }
};
const fmtDateInput = (v) => {
  if (!v) return '';
  try {
    return new Date(v).toISOString().slice(0, 10);
  } catch {
    return '';
  }
};

/* ─── tabs ──────────────────────────────────────────────────────── */
const TABS = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'medical', label: 'Medical Info', icon: Heart },
  { id: 'emergency', label: 'Emergency Contact', icon: Shield },
  { id: 'account', label: 'Account', icon: Lock },
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
const GENDERS = ['Male', 'Female', 'Other'];
const MARITAL = ['Single', 'Married', 'Divorced', 'Widowed'];
const PROVINCES = [
  'Western', 'Central', 'Southern', 'Northern', 'Eastern',
  'North Western', 'North Central', 'Uva', 'Sabaragamuwa',
];
const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Mullaitivu', 'Vavuniya', 'Trincomalee', 'Batticaloa', 'Ampara',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Moneragala', 'Ratnapura', 'Kegalle',
];

/* ─── sub-components ────────────────────────────────────────────── */
const InfoRow = ({ icon: Icon, label, value, accent = false }) => (
  <div className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0">
    <div className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${accent ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-700'}`}>
      <Icon className="w-4 h-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium">{label}</p>
      <p className={`mt-0.5 text-sm font-semibold break-words ${value ? 'text-slate-800' : 'text-slate-400 italic'}`}>
        {value || 'Not provided'}
      </p>
    </div>
  </div>
);

const TagList = ({ items, colorClass = 'bg-rose-50 text-rose-700 border-rose-100' }) => {
  if (!items?.length) return <p className="text-sm text-slate-400 italic">None recorded</p>;
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {items.map((item, i) => (
        <span key={i} className={`text-xs font-medium px-3 py-1 rounded-full border ${colorClass}`}>
          {item}
        </span>
      ))}
    </div>
  );
};

const FormField = ({ label, required, children }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-semibold text-slate-600 tracking-wide">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
  </div>
);

const inputCls =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2e7843] focus:border-[#2e7843] transition disabled:bg-slate-50 disabled:text-slate-400';
const selectCls =
  'w-full pl-3.5 pr-10 py-2.5 text-sm appearance-none cursor-pointer bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2e7843] focus:border-[#2e7843] transition disabled:bg-slate-50 disabled:text-slate-400';

// Styled select wrapper with custom chevron
const SelectField = ({ name, value, onChange, children }) => (
  <div className="relative">
    <select name={name} value={value} onChange={onChange} className={selectCls}>
      {children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 pr-3 flex items-center">
      <ChevronDown className="w-4 h-4 text-[#2e7843]" />
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */
const MyProfilePage = () => {
  const { user: authUser, logout, updateUser } = useAuth();
  const isPatient = authUser?.role === 'patient';

  const [profile, setProfile] = useState(null);   // Patient document
  const [userInfo, setUserInfo] = useState(null);  // User document
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  /* load --------------------------------------------------------- */
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      if (isPatient) {
        const res = await patientService.getMyProfile();
        setProfile(res.data.profile);
        setUserInfo(res.data.user);
      }
    } catch (err) {
      toast.error('Failed to load profile details');
    } finally {
      setLoading(false);
    }
  }, [isPatient]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  /* derived ------------------------------------------------------- */
  const p = profile || {};
  const u = userInfo || authUser || {};
  const displayName = fmt(p.fullName) || fmt(u.name) || 'My Profile';
  const allergiesList = Array.isArray(p.allergies) ? p.allergies.filter(Boolean) : [];
  const medsList = Array.isArray(p.currentMedications) ? p.currentMedications.filter(Boolean) : [];

  /* init edit form from profile ----------------------------------- */
  const startEditing = () => {
    setForm({
      firstName: p.firstName || '',
      lastName: p.lastName || '',
      fullName: p.fullName || '',
      nic: p.nic || '',
      dob: fmtDateInput(p.dob),
      gender: p.gender || '',
      phone: p.phone || '',
      alternatePhone: p.alternatePhone || '',
      address: p.address || '',
      occupation: p.occupation || '',
      maritalStatus: p.maritalStatus || '',
      district: p.district || '',
      province: p.province || '',
      bloodGroup: p.bloodGroup || 'Unknown',
      height: p.height || '',
      weight: p.weight || '',
      allergies: allergiesList.join(', '),
      currentMedications: medsList.join(', '),
      contactPersonName: p.emergencyContact?.name || '',
      relationship: p.emergencyContact?.relationship || '',
      emergencyMobileNumber: p.emergencyContact?.phone || '',
      emailAddress: u.email || '',
    });
    setEditing(true);
  };

  const cancelEditing = () => { setEditing(false); };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  /* save ---------------------------------------------------------- */
  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        ...form,
        allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
        currentMedications: form.currentMedications
          ? form.currentMedications.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        emergencyContact: {
          name: form.contactPersonName,
          phone: form.emergencyMobileNumber,
          relationship: form.relationship,
        },
      };
      const res = await patientService.updateMyProfile(payload);
      setProfile(res.data.profile);
      setUserInfo(res.data.user);
      if (updateUser) updateUser({ ...authUser, ...res.data.user });
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  /* ─── loading ─────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading your profile…</p>
        </div>
      </div>
    );
  }

  /* ─── non-patient view (staff profile) ─────────────────────────── */
  if (!isPatient) {
    return <StaffProfileView authUser={authUser} logout={logout} />;
  }

  /* ─── patient profile view ─────────────────────────────────────── */
  return (
    <div className="space-y-6 pb-10">

      {/* ── HERO BANNER ─────────────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #0f2d1a 0%, #1a4a2e 40%, #2e7843 80%, #3d9157 100%)' }}>
        {/* decorative orbs */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-emerald-300/10 blur-2xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="relative p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">

            {/* avatar */}
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white/10 border-2 border-white/20 flex items-center justify-center text-white backdrop-blur-sm">
                {p.profilePhoto ? (
                  <img src={p.profilePhoto} alt={displayName} className="w-full h-full object-cover rounded-3xl" />
                ) : (
                  <User className="w-12 h-12 sm:w-14 sm:h-14 opacity-90" />
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-emerald-400 border-2 border-white/30 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* identity */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/15">
                  Patient
                </span>
                {p.patientId && (
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    #{p.patientId}
                  </span>
                )}
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  p.status === 'Active'
                    ? 'bg-green-400/20 text-green-200 border border-green-400/30'
                    : 'bg-slate-400/20 text-slate-200 border border-slate-400/30'
                }`}>
                  {p.status || 'Active'}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white truncate">{displayName}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/70">
                {u.email && <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{u.email}</span>}
                {p.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{p.phone}</span>}
                {p.age != null && <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{p.age} years old</span>}
                {p.bloodGroup && p.bloodGroup !== 'Unknown' && (
                  <span className="flex items-center gap-1.5"><Droplets className="w-3.5 h-3.5 text-red-300" />{p.bloodGroup}</span>
                )}
              </div>
            </div>

            {/* actions */}
            <div className="flex flex-wrap gap-3 shrink-0">
              {!editing && (
                <button
                  onClick={startEditing}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition shadow-lg"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
              <Link
                to="/change-password"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <Lock className="w-4 h-4" />
                Change Password
              </Link>
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500/30 hover:border-red-400/40 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>

          {/* quick stats strip */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Patient Since', value: fmtDate(p.registeredDate) || fmtDate(p.createdAt) || '—', icon: Clock },
              { label: 'Blood Group', value: (p.bloodGroup && p.bloodGroup !== 'Unknown') ? p.bloodGroup : '—', icon: Droplets },
              { label: 'Height', value: fmt(p.height) || '—', icon: Ruler },
              { label: 'Weight', value: fmt(p.weight) || '—', icon: Weight },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-2xl bg-white/8 border border-white/10 p-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-white/60 text-xs mb-1">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </div>
                <p className="text-base font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── TAB BAR ─────────────────────────────────────────────────── */}
      <div className="flex gap-1 p-1.5 bg-slate-100 rounded-2xl overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setActiveTab(id); if (editing) cancelEditing(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-1 justify-center ${
              activeTab === id
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* ── TAB CONTENT ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

        {/* ── top bar (title + edit controls) ──────────────────────── */}
        <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-600 font-bold">
              {TABS.find((t) => t.id === activeTab)?.label}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {activeTab === 'personal' && 'Personal & Contact Details'}
              {activeTab === 'medical' && 'Medical Information'}
              {activeTab === 'emergency' && 'Emergency Contact'}
              {activeTab === 'account' && 'Account Information'}
            </h2>
          </div>
          {activeTab !== 'account' && (
            <div className="flex items-center gap-2">
              {editing ? (
                <>
                  <Button variant="secondary" size="sm" onClick={cancelEditing} icon={X} disabled={saving}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleSave} icon={Save} isLoading={saving}>
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button variant="outline" size="sm" onClick={startEditing} icon={Edit3}>
                  Edit
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="p-6">

          {/* ═══ PERSONAL INFO ════════════════════════════════════════ */}
          {activeTab === 'personal' && (
            editing ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="First Name">
                  <input name="firstName" value={form.firstName} onChange={handleChange} className={inputCls} placeholder="First name" />
                </FormField>
                <FormField label="Last Name">
                  <input name="lastName" value={form.lastName} onChange={handleChange} className={inputCls} placeholder="Last name" />
                </FormField>
                <FormField label="Full Name" required>
                  <input name="fullName" value={form.fullName} onChange={handleChange} className={inputCls} placeholder="Full name as on NIC" />
                </FormField>
                <FormField label="NIC Number">
                  <input name="nic" value={form.nic} onChange={handleChange} className={inputCls} placeholder="e.g. 200012345678" />
                </FormField>
                <FormField label="Date of Birth">
                  <input type="date" name="dob" value={form.dob} onChange={handleChange} className={inputCls} max={new Date().toISOString().slice(0, 10)} />
                </FormField>
                <FormField label="Gender" required>
                  <SelectField name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Select gender</option>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </SelectField>
                </FormField>
                <FormField label="Mobile Number" required>
                  <input name="phone" value={form.phone} onChange={handleChange} className={inputCls} placeholder="07X XXXXXXX" />
                </FormField>
                <FormField label="Alternate Phone">
                  <input name="alternatePhone" value={form.alternatePhone} onChange={handleChange} className={inputCls} placeholder="Optional" />
                </FormField>
                <FormField label="Email Address">
                  <input type="email" name="emailAddress" value={form.emailAddress} onChange={handleChange} className={inputCls} placeholder="your@email.com" />
                </FormField>
                <FormField label="Occupation">
                  <input name="occupation" value={form.occupation} onChange={handleChange} className={inputCls} placeholder="Your occupation" />
                </FormField>
                <FormField label="Marital Status">
                  <SelectField name="maritalStatus" value={form.maritalStatus} onChange={handleChange}>
                    <option value="">Select status</option>
                    {MARITAL.map((m) => <option key={m} value={m}>{m}</option>)}
                  </SelectField>
                </FormField>
                <FormField label="District">
                  <SelectField name="district" value={form.district} onChange={handleChange}>
                    <option value="">Select district</option>
                    {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </SelectField>
                </FormField>
                <FormField label="Province">
                  <SelectField name="province" value={form.province} onChange={handleChange}>
                    <option value="">Select province</option>
                    {PROVINCES.map((prov) => <option key={prov} value={prov}>{prov}</option>)}
                  </SelectField>
                </FormField>
                <FormField label="Address" className="sm:col-span-2">
                  <textarea name="address" value={form.address} onChange={handleChange} rows={3} className={inputCls} placeholder="No. XX, Street, City" />
                </FormField>
              </div>
            ) : (
              <div className="grid gap-0 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                <div className="sm:pr-6 space-y-0">
                  <InfoRow icon={Hash} label="Patient ID" value={p.patientId} accent />
                  <InfoRow icon={User} label="Full Name" value={fmt(p.fullName)} />
                  <InfoRow icon={User} label="First Name" value={fmt(p.firstName)} />
                  <InfoRow icon={User} label="Last Name" value={fmt(p.lastName)} />
                  <InfoRow icon={BadgeCheck} label="NIC Number" value={fmt(p.nic)} />
                  <InfoRow icon={Calendar} label="Date of Birth" value={fmtDate(p.dob)} />
                  <InfoRow icon={User} label="Gender" value={fmt(p.gender)} />
                  <InfoRow icon={Briefcase} label="Marital Status" value={fmt(p.maritalStatus)} />
                </div>
                <div className="sm:pl-6 pt-0 space-y-0">
                  <InfoRow icon={Mail} label="Email Address" value={fmt(u.email)} accent />
                  <InfoRow icon={Phone} label="Mobile Number" value={fmt(p.phone)} />
                  <InfoRow icon={Phone} label="Alternate Phone" value={fmt(p.alternatePhone)} />
                  <InfoRow icon={Briefcase} label="Occupation" value={fmt(p.occupation)} />
                  <InfoRow icon={Globe2} label="District" value={fmt(p.district)} />
                  <InfoRow icon={Building2} label="Province" value={fmt(p.province)} />
                  <InfoRow icon={MapPin} label="Address" value={fmt(p.address)} />
                </div>
              </div>
            )
          )}

          {/* ═══ MEDICAL INFO ═════════════════════════════════════════ */}
          {activeTab === 'medical' && (
            editing ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Blood Group">
                  <SelectField name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                    {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                  </SelectField>
                </FormField>
                <FormField label="Height (e.g. 165 cm)">
                  <input name="height" value={form.height} onChange={handleChange} className={inputCls} placeholder="165 cm" />
                </FormField>
                <FormField label="Weight (e.g. 60 kg)">
                  <input name="weight" value={form.weight} onChange={handleChange} className={inputCls} placeholder="60 kg" />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField label="Allergies (comma-separated)">
                    <input name="allergies" value={form.allergies} onChange={handleChange} className={inputCls} placeholder="e.g. Penicillin, Pollen, Dust" />
                  </FormField>
                </div>
                <div className="sm:col-span-2">
                  <FormField label="Current Medications (comma-separated)">
                    <input name="currentMedications" value={form.currentMedications} onChange={handleChange} className={inputCls} placeholder="e.g. Metformin 500mg, Atorvastatin" />
                  </FormField>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* vitals */}
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { icon: Droplets, label: 'Blood Group', value: (p.bloodGroup && p.bloodGroup !== 'Unknown') ? p.bloodGroup : null, color: 'bg-red-50 text-red-700' },
                    { icon: Ruler, label: 'Height', value: fmt(p.height), color: 'bg-blue-50 text-blue-700' },
                    { icon: Weight, label: 'Weight', value: fmt(p.weight), color: 'bg-purple-50 text-purple-700' },
                  ].map(({ icon: Icon, label, value, color }) => (
                    <div key={label} className={`rounded-2xl border border-slate-100 p-4 flex items-center gap-3 ${value ? '' : 'opacity-60'}`}>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-widest">{label}</p>
                        <p className="font-bold text-slate-800 text-base">{value || '—'}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* allergies */}
                <div className="rounded-2xl border border-slate-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <h3 className="text-sm font-bold text-slate-800">Allergies</h3>
                  </div>
                  <TagList items={allergiesList} colorClass="bg-rose-50 text-rose-700 border-rose-100" />
                </div>

                {/* medications */}
                <div className="rounded-2xl border border-slate-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Pill className="w-4 h-4 text-violet-500" />
                    <h3 className="text-sm font-bold text-slate-800">Current Medications</h3>
                  </div>
                  <TagList items={medsList} colorClass="bg-violet-50 text-violet-700 border-violet-100" />
                </div>

                {/* medical conditions */}
                {p.medicalConditions?.length > 0 && (
                  <div className="rounded-2xl border border-slate-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Activity className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-sm font-bold text-slate-800">Medical Conditions</h3>
                    </div>
                    <div className="space-y-3">
                      {p.medicalConditions.map((cond, i) => (
                        <div key={i} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{cond.conditionName}</p>
                            {cond.notes && <p className="text-xs text-slate-500 mt-0.5">{cond.notes}</p>}
                            {cond.diagnosedDate && (
                              <p className="text-xs text-slate-400 mt-0.5">Diagnosed: {fmtDate(cond.diagnosedDate)}</p>
                            )}
                          </div>
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                            cond.status === 'Active' ? 'bg-amber-50 text-amber-700 border border-amber-100'
                            : cond.status === 'Resolved' ? 'bg-green-50 text-green-700 border border-green-100'
                            : 'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                            {cond.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          )}

          {/* ═══ EMERGENCY CONTACT ════════════════════════════════════ */}
          {activeTab === 'emergency' && (
            editing ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Contact Person Name">
                  <input name="contactPersonName" value={form.contactPersonName} onChange={handleChange} className={inputCls} placeholder="Full name" />
                </FormField>
                <FormField label="Relationship">
                  <input name="relationship" value={form.relationship} onChange={handleChange} className={inputCls} placeholder="e.g. Spouse, Parent, Sibling" />
                </FormField>
                <FormField label="Emergency Mobile Number">
                  <input name="emergencyMobileNumber" value={form.emergencyMobileNumber} onChange={handleChange} className={inputCls} placeholder="07X XXXXXXX" />
                </FormField>
              </div>
            ) : (
              <div className="space-y-4">
                {p.emergencyContact?.name || p.emergencyContact?.phone ? (
                  <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-amber-100 p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Shield className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-amber-700 font-bold">Emergency Contact</p>
                        <p className="text-lg font-bold text-slate-800">{fmt(p.emergencyContact?.name) || 'Name not provided'}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <InfoRow icon={Users} label="Relationship" value={fmt(p.emergencyContact?.relationship)} accent />
                      <InfoRow icon={Phone} label="Phone Number" value={fmt(p.emergencyContact?.phone)} accent />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-medium text-slate-600">No emergency contact added</p>
                    <p className="text-xs text-slate-400 mt-1">Click <strong>Edit</strong> to add an emergency contact</p>
                  </div>
                )}
              </div>
            )
          )}

          {/* ═══ ACCOUNT ══════════════════════════════════════════════ */}
          {activeTab === 'account' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Hash, label: 'Patient ID', value: p.patientId, accent: true },
                  { icon: Shield, label: 'Account Status', value: p.status || 'Active' },
                  { icon: Clock, label: 'Registered On', value: fmtDate(p.registeredDate) || fmtDate(p.createdAt) },
                  { icon: Activity, label: 'Last Updated', value: fmtDate(p.updatedAt) },
                  { icon: Mail, label: 'Email Address', value: fmt(u.email) },
                  { icon: Users, label: 'Account Role', value: u.role ? (u.role.charAt(0).toUpperCase() + u.role.slice(1)) : 'Patient' },
                ].map(({ icon: Icon, label, value, accent }) => (
                  <div key={label} className={`rounded-2xl border p-4 flex items-center gap-3 ${accent ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500 shadow-sm border border-slate-200'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium">{label}</p>
                      <p className={`mt-0.5 text-sm font-bold truncate ${value ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                        {value || 'Not provided'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-100 p-5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Password & Security</p>
                  <p className="text-xs text-slate-500 mt-0.5">Manage your account password</p>
                </div>
                <Link
                  to="/change-password"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition"
                >
                  Change Password <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

/* ─── Staff fallback ────────────────────────────────────────────── */
const roleActionMap = {
  admin: { label: 'Go to dashboard', to: '/admin/dashboard' },
  doctor: { label: 'Go to dashboard', to: '/doctor/dashboard' },
  therapist: { label: 'Go to dashboard', to: '/doctor/dashboard' },
  nurse: { label: 'Go to dashboard', to: '/doctor/dashboard' },
  intern: { label: 'Go to dashboard', to: '/doctor/dashboard' },
  receptionist: { label: 'Go to dashboard', to: '/receptionist/dashboard' },
};

const StaffProfileView = ({ authUser, logout }) => {
  const { user: authUserFromHook } = useAuth();
  const user = authUser || authUserFromHook;
  const displayName = user?.fullName || user?.name || 'My Profile';
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Staff';
  const roleAction = roleActionMap[user?.role];

  return (
    <div className="space-y-6">
      <div className="relative rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #0f2d1a 0%, #1a4a2e 40%, #2e7843 80%, #3d9157 100%)' }}>
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5 blur-3xl" />
        <div className="relative p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-3xl bg-white/10 border-2 border-white/20 flex items-center justify-center text-white">
                <User className="w-10 h-10" />
              </div>
              <div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/15">
                  {roleLabel}
                </span>
                <h1 className="mt-2 text-3xl font-bold text-white">{displayName}</h1>
                <p className="mt-1 text-sm text-white/70">{user?.email}</p>
              </div>
            </div>
            <div className="flex gap-3">
              {roleAction && (
                <Link to={roleAction.to} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition shadow-lg">
                  {roleAction.label}
                </Link>
              )}
              <button onClick={logout} className="inline-flex items-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500/30 transition">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: User, label: 'Full Name', value: displayName },
          { icon: Mail, label: 'Email', value: user?.email },
          { icon: Phone, label: 'Phone', value: user?.phone },
          { icon: Shield, label: 'Role', value: roleLabel },
          { icon: Activity, label: 'Status', value: user?.status || (user?.isActive ? 'Active' : '—') },
          { icon: Clock, label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-emerald-700 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium">{label}</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800 truncate">{value || '—'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyProfilePage;
