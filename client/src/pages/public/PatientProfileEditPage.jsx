import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  Droplet,
  Loader,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  User
} from 'lucide-react';
import toast from 'react-hot-toast';
import PublicSiteLayout from '../../components/public/PublicSiteLayout';
import Input from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

const PROVINCES_AND_DISTRICTS = {
  Western: ['Colombo', 'Gampaha', 'Kalutara'],
  Central: ['Kandy', 'Matale', 'Nuwara Eliya'],
  Southern: ['Galle', 'Matara', 'Hambantota'],
  Northern: ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  Eastern: ['Trincomalee', 'Batticaloa', 'Ampara'],
  'North Western': ['Kurunegala', 'Puttalam'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  Uva: ['Badulla', 'Monaragala'],
  Sabaragamuwa: ['Ratnapura', 'Kegalle']
};

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MARITAL_STATUS_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const provinceOptions = Object.keys(PROVINCES_AND_DISTRICTS);

const todayValue = new Date().toISOString().split('T')[0];
const yesterdayValue = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};

const toDisplayDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString();
};

const toText = (value) => String(value ?? '').trim();

const splitName = (value = '') => {
  const parts = String(value).trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ')
  };
};

const calculateAge = (dateValue) => {
  if (!dateValue) return '';
  const birthDate = new Date(dateValue);
  if (Number.isNaN(birthDate.getTime())) return '';
  const diff = Date.now() - birthDate.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read uploaded file'));
    reader.readAsDataURL(file);
  });

const buildProfileForm = (profile = {}, user = {}) => {
  const registrationData = profile.registrationData || {};
  const emergencyContact = profile.emergencyContact || registrationData.emergencyContact || {};
  const fullName = profile.fullName || user.name || '';
  const nameParts = splitName(fullName);
  const province = profile.province || registrationData.province || '';

  return {
    patientId: profile.patientId || '',
    firstName: profile.firstName || registrationData.firstName || nameParts.firstName,
    lastName: profile.lastName || registrationData.lastName || nameParts.lastName,
    fullName,
    gender: profile.gender || registrationData.gender || '',
    dob: toDateInputValue(profile.dob || registrationData.dateOfBirth),
    nic: profile.nic || registrationData.nic || user.nic || '',
    maritalStatus: profile.maritalStatus || registrationData.maritalStatus || '',
    occupation: profile.occupation || registrationData.occupation || '',
    phone: profile.phone || user.phone || registrationData.mobileNumber || '',
    alternatePhone: profile.alternatePhone || registrationData.alternativeNumber || '',
    emailAddress: user.email || registrationData.emailAddress || registrationData.email || '',
    address: profile.address || registrationData.address || '',
    province,
    district: profile.district || registrationData.district || '',
    contactPersonName:
      profile.emergencyContact?.name || emergencyContact.name || registrationData.contactPersonName || '',
    relationship:
      profile.emergencyContact?.relationship || emergencyContact.relationship || registrationData.relationship || '',
    emergencyMobileNumber:
      profile.emergencyContact?.phone || emergencyContact.phone || registrationData.emergencyMobileNumber || '',
    bloodGroup: profile.bloodGroup || registrationData.bloodGroup || 'Unknown',
    allergies: Array.isArray(profile.allergies)
      ? profile.allergies.join(', ')
      : toText(registrationData.allergies || ''),
    medicalConditions: Array.isArray(profile.medicalConditions)
      ? profile.medicalConditions.map((item) => item?.conditionName || item).filter(Boolean).join(', ')
      : toText(registrationData.existingMedicalConditions || registrationData.medicalConditions || ''),
    currentMedications: Array.isArray(profile.currentMedications)
      ? profile.currentMedications.join(', ')
      : toText(registrationData.currentMedications || ''),
    height: toText(profile.height || registrationData.height || ''),
    weight: toText(profile.weight || registrationData.weight || ''),
    profilePhoto: profile.profilePhoto || registrationData.profilePhoto || '',
    status: profile.status || 'Active',
    registeredDate: profile.registeredDate || profile.createdAt || '',
    registeredBy: registrationData.registeredBy || 'Patient (Self)'
  };
};

const SummaryPill = ({ label, value, icon: Icon }) => (
  <div className="rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-4 flex items-center gap-4 hover:bg-white/[0.12] transition-colors">
    {Icon ? (
      <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-[#d6c28d]" />
      </div>
    ) : null}
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-[0.28em] text-white/55 font-semibold">{label}</p>
      <p className="mt-1 text-base font-bold text-white truncate">{value || '—'}</p>
    </div>
  </div>
);

const SectionHeading = ({ icon: Icon, title, subtitle }) => (
  <div className="border-b border-[#ebe2ce] pb-4">
    <div className="flex items-center gap-2">
      <Icon className="w-5 h-5 text-[#c59218]" />
      <h2 className="text-xl font-bold text-[#143d22]">{title}</h2>
    </div>
    {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
  </div>
);

const PatientProfileEditPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [formData, setFormData] = useState(() => buildProfileForm({}, user));

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'patient') {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await api.get('/patients/me');
        const payload = response.data?.data || {};
        const profile = payload.profile || {};
        const apiUser = payload.user || user || {};
        setProfileData(profile);
        setFormData(buildProfileForm(profile, apiUser));
      } catch (error) {
        toast.error('Failed to load profile');
        setProfileData(null);
        setFormData(buildProfileForm({}, user || {}));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, navigate, user]);

  const districtOptions = useMemo(
    () => (formData.province ? PROVINCES_AND_DISTRICTS[formData.province] || [] : []),
    [formData.province]
  );

  const ageValue = calculateAge(formData.dob);
  const photoPreview = formData.profilePhoto || '';

  const updateField = (fieldName, value) => {
    setFormData((current) => {
      const next = { ...current, [fieldName]: value };

      if (fieldName === 'firstName' || fieldName === 'lastName') {
        next.fullName = [fieldName === 'firstName' ? value : current.firstName, fieldName === 'lastName' ? value : current.lastName]
          .filter(Boolean)
          .join(' ')
          .trim();
      }

      if (fieldName === 'province') {
        next.district = '';
      }

      return next;
    });
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.');
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      updateField('profilePhoto', dataUrl);
    } catch (error) {
      toast.error('Failed to load the selected image.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.gender || !formData.nic || !formData.address) {
      toast.error('Please complete the required profile details.');
      return;
    }

    if (!formData.province || !formData.district) {
      toast.error('Please select your province and district.');
      return;
    }

    if (!formData.contactPersonName || !formData.relationship || !formData.emergencyMobileNumber) {
      toast.error('Please complete the emergency contact details.');
      return;
    }

    if (formData.dob && formData.dob >= todayValue) {
      toast.error('Date of birth must be before today.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...formData,
        dob: formData.dob || undefined,
        emailAddress: formData.emailAddress || undefined,
        emergencyContact: {
          name: formData.contactPersonName,
          phone: formData.emergencyMobileNumber,
          relationship: formData.relationship
        }
      };

      const response = await api.patch('/patients/me', payload);
      const nextProfile = response.data?.data?.profile;
      const nextUser = response.data?.data?.user;

      if (nextProfile) {
        setProfileData(nextProfile);
        setFormData(buildProfileForm(nextProfile, nextUser || user || {}));
      }

      if (nextUser) {
        updateUser(nextUser);
      }

      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PublicSiteLayout backgroundClassName="bg-[#f7f2e8]">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="w-10 h-10 animate-spin text-[#143d22]" />
        </div>
      </PublicSiteLayout>
    );
  }

  return (
    <PublicSiteLayout backgroundClassName="bg-[#f7f2e8]">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <img src="/home_hero_bg.jpg" alt="" className="h-full w-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f7f2e8]/95 via-[#f7f2e8]/90 to-[#f7f2e8]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="rounded-[2.25rem] border border-[#e8dcc0] bg-white/70 backdrop-blur-sm shadow-xl overflow-hidden mb-8">
            <div className="relative bg-gradient-to-r from-[#143d22] via-[#1c4a2a] to-[#2a6b39] text-white p-8 sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_28%)]" />
              <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/15 flex items-center justify-center overflow-hidden">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-[#d6c28d]" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-[#d6c28d]">Patient Profile</p>
                    <h1 className="mt-2 text-3xl sm:text-4xl font-bold font-serif">{formData.fullName || user?.name}</h1>
                    <p className="mt-2 text-white/80">
                      Review and update your contact, medical, and emergency details from one place.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 min-w-[340px]">
                  <SummaryPill label="Patient ID" value={formData.patientId || 'Auto generated'} icon={ShieldCheck} />
                  <SummaryPill label="Email" value={formData.emailAddress || user?.email} icon={Mail} />
                  <SummaryPill label="Status" value={formData.status || 'Active'} icon={Activity} />
                  <SummaryPill label="Registered" value={toDisplayDate(formData.registeredDate)} icon={CalendarDays} />
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] border border-[#ebe2ce] shadow-sm p-6 sm:p-10 space-y-8">
            <div className="space-y-5">
              <SectionHeading
                icon={User}
                title="Personal Information"
                subtitle="Edit the details that identify you in the clinic system."
              />
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
                  <Input label="Patient ID" value={formData.patientId} readOnly variant="brand" />
                  <Input label="Full Name" value={formData.fullName} readOnly variant="brand" />
                  <Input
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    placeholder="Enter first name"
                    required
                    variant="brand"
                  />
                  <Input
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    placeholder="Enter last name"
                    required
                    variant="brand"
                  />
                  <Input
                    label="Gender"
                    type="select"
                    name="gender"
                    value={formData.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    options={GENDER_OPTIONS}
                    required
                    variant="brand"
                  />
                  <Input
                    label="Date of Birth"
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={(e) => updateField('dob', e.target.value)}
                    max={yesterdayValue}
                    required
                    variant="brand"
                  />
                  <Input label="Age" value={ageValue} readOnly variant="brand" />
                  <Input
                    label="NIC / Passport"
                    name="nic"
                    value={formData.nic}
                    onChange={(e) => updateField('nic', e.target.value)}
                    placeholder="Enter NIC or passport number"
                    required
                    variant="brand"
                  />
                  <Input
                    label="Marital Status"
                    type="select"
                    name="maritalStatus"
                    value={formData.maritalStatus}
                    onChange={(e) => updateField('maritalStatus', e.target.value)}
                    options={MARITAL_STATUS_OPTIONS}
                    placeholder="Select marital status"
                    variant="brand"
                  />
                  <Input
                    label="Occupation"
                    name="occupation"
                    value={formData.occupation}
                    onChange={(e) => updateField('occupation', e.target.value)}
                    placeholder="Enter occupation"
                    variant="brand"
                  />
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#ebe2ce] bg-[#faf8f2] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Profile Photo</p>
                    <div className="mt-3 overflow-hidden rounded-2xl border border-dashed border-[#d7ceb9] bg-white">
                      <div className="aspect-[4/3] bg-[#f6f2ea] flex items-center justify-center overflow-hidden">
                        {photoPreview ? (
                          <img src={photoPreview} alt="Profile preview" className="h-full w-full object-cover" />
                        ) : (
                          <div className="text-center px-6">
                            <User className="w-12 h-12 text-[#c59218] mx-auto" />
                            <p className="mt-3 text-sm font-semibold text-slate-600">Upload a clear profile photo</p>
                          </div>
                        )}
                      </div>
                      <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#143d22] hover:bg-[#faf8f2] transition">
                        <span className="inline-flex items-center gap-2">
                          <Upload className="w-4 h-4" />
                          Change Photo
                        </span>
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <SectionHeading
                icon={MapPin}
                title="Contact Information"
                subtitle="Keep your phone, address, and email aligned with your active account."
              />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Mobile Number"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="07X XXX XXXX"
                  required
                  variant="brand"
                />
                <Input
                  label="Alternative Number"
                  name="alternatePhone"
                  value={formData.alternatePhone}
                  onChange={(e) => updateField('alternatePhone', e.target.value)}
                  placeholder="Optional backup number"
                  variant="brand"
                />
                <Input
                  label="Email Address"
                  type="email"
                  name="emailAddress"
                  value={formData.emailAddress}
                  onChange={(e) => updateField('emailAddress', e.target.value)}
                  placeholder="Enter email address"
                  variant="brand"
                />
                <Input
                  label="Province"
                  type="select"
                  name="province"
                  value={formData.province}
                  onChange={(e) => updateField('province', e.target.value)}
                  options={provinceOptions}
                  placeholder="Select province"
                  required
                  variant="brand"
                />
                <Input
                  label="District"
                  type="select"
                  name="district"
                  value={formData.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  options={districtOptions}
                  placeholder={formData.province ? 'Select district' : 'Select province first'}
                  required
                  variant="brand"
                />
                <Input
                  label="Address"
                  type="textarea"
                  name="address"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Full address"
                  rows={4}
                  required
                  variant="brand"
                />
              </div>
            </div>

            <div className="space-y-5">
              <SectionHeading
                icon={Phone}
                title="Emergency Contact"
                subtitle="Tell us who to reach if your clinic needs a backup contact."
              />
              <div className="grid md:grid-cols-3 gap-4">
                <Input
                  label="Contact Person Name"
                  name="contactPersonName"
                  value={formData.contactPersonName}
                  onChange={(e) => updateField('contactPersonName', e.target.value)}
                  placeholder="Emergency contact name"
                  required
                  variant="brand"
                />
                <Input
                  label="Relationship"
                  name="relationship"
                  value={formData.relationship}
                  onChange={(e) => updateField('relationship', e.target.value)}
                  placeholder="Spouse, sibling, friend"
                  required
                  variant="brand"
                />
                <Input
                  label="Emergency Mobile Number"
                  name="emergencyMobileNumber"
                  value={formData.emergencyMobileNumber}
                  onChange={(e) => updateField('emergencyMobileNumber', e.target.value)}
                  placeholder="07X XXX XXXX"
                  required
                  variant="brand"
                />
              </div>
            </div>

            <div className="space-y-5">
              <SectionHeading
                icon={Activity}
                title="Medical Information"
                subtitle="These details help the clinic prepare care and follow-up support."
              />
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Blood Group"
                  type="select"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                  options={BLOOD_GROUPS}
                  icon={Droplet}
                  required
                  variant="brand"
                />
                <Input
                  label="Height"
                  name="height"
                  value={formData.height}
                  onChange={(e) => updateField('height', e.target.value)}
                  placeholder="e.g. 165 cm"
                  variant="brand"
                />
                <Input
                  label="Weight"
                  name="weight"
                  value={formData.weight}
                  onChange={(e) => updateField('weight', e.target.value)}
                  placeholder="e.g. 62 kg"
                  variant="brand"
                />
                <Input
                  label="Allergies"
                  type="textarea"
                  name="allergies"
                  value={formData.allergies}
                  onChange={(e) => updateField('allergies', e.target.value)}
                  placeholder="Separate items with commas"
                  rows={3}
                  variant="brand"
                />
                <Input
                  label="Existing Medical Conditions"
                  type="textarea"
                  name="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={(e) => updateField('medicalConditions', e.target.value)}
                  placeholder="Separate items with commas"
                  rows={3}
                  variant="brand"
                />
                <Input
                  label="Current Medications"
                  type="textarea"
                  name="currentMedications"
                  value={formData.currentMedications}
                  onChange={(e) => updateField('currentMedications', e.target.value)}
                  placeholder="Separate items with commas"
                  rows={3}
                  variant="brand"
                />
              </div>
            </div>

            <div className="space-y-5">
              <SectionHeading
                icon={ShieldCheck}
                title="System Information"
                subtitle="These fields are managed by the clinic system and help keep your record organized."
              />
              <div className="grid md:grid-cols-3 gap-4">
                <Input label="Registered Date" value={toDisplayDate(formData.registeredDate)} readOnly variant="brand" />
                <Input label="Registered By" value={formData.registeredBy} readOnly variant="brand" />
                <Input label="Account Status" value={formData.status} readOnly variant="brand" />
              </div>
              <div className="rounded-2xl border border-[#ebe2ce] bg-[#faf8f2] p-4 text-sm text-slate-600 leading-7">
                Your patient ID and system status stay managed by the clinic, but the rest of your profile is now
                editable here in one clear form.
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-[#ebe2ce]">
              <p className="text-sm text-slate-500">
                Keep your profile current so bookings, follow-ups, and clinic records stay accurate.
              </p>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#143d22] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/15 transition hover:bg-[#0f311a] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PublicSiteLayout>
  );
};

export default PatientProfileEditPage;
