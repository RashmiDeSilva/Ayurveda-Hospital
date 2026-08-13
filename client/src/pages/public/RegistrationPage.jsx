import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import PublicHeader from '../../components/public/PublicHeader';
import Input from '../../components/common/Input';
import { CLINICS } from '../../data/publicCatalog';
import { publicService } from '../../services/publicService';

const todayValue = new Date().toISOString().split('T')[0];
const yesterdayValue = new Date(Date.now() - 86400000).toISOString().split('T')[0];

const clinicOptions = CLINICS.map((clinic) => clinic.name);
const weekdayOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const specializationOptions = [
  'Kayachikitsa (General Medicine)',
  'Shalya Tantra (Ayurvedic Surgery)',
  'Shalakya Tantra (ENT & Ophthalmology)',
  'Kaumarabhritya (Pediatrics)',
  'Panchakarma Specialist',
  'Prasuti Tantra & Stree Roga (Gynaecology & Obstetrics)',
  'Agada Tantra (Toxicology)',
  'Swasthavritta & Yoga (Preventive Medicine)',
  'Sandhi Roga Specialist (Joint Pain & Arthritis)',
  'Twak Roga Specialist (Skin & Dermatology)',
  'Prameha Care (Diabetes & Metabolic Care)',
  'Vatha Roga Specialist (Nerve & Spine Care)',
  'Pain Management Specialist',
  'Wellness & Rejuvenation Consultant',
  'General Ayurvedic Physician'
];

const internDepartmentOptions = [
  'Panchakarma Unit',
  'Sandhi Roga Clinic',
  'Twak Roga Clinic',
  'Prameha Clinic',
  'Vatha Roga Clinic',
  'Pain Management Clinic',
  'Sthree Roga Clinic',
  'Prasuti Tantra',
  'Wellness Clinic',
  'General OPD',
  'Ayurvedic Pharmacy & Dispensary',
  'Inward & IPD Unit',
  'Administrative Department'
];

const PROVINCES_AND_DISTRICTS = {
  'Western': ['Colombo', 'Gampaha', 'Kalutara'],
  'Central': ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern': ['Galle', 'Matara', 'Hambantota'],
  'Northern': ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  'Eastern': ['Trincomalee', 'Batticaloa', 'Ampara'],
  'North Western': ['Kurunegala', 'Puttalam'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  'Uva': ['Badulla', 'Monaragala'],
  'Sabaragamuwa': ['Ratnapura', 'Kegalle']
};
const provinceOptions = Object.keys(PROVINCES_AND_DISTRICTS);

const field = (name, label, type = 'text', extra = {}) => ({
  name,
  label,
  type,
  ...extra
});

const section = (title, description, fields) => ({
  title,
  description,
  fields
});

const calculateAge = (dateValue) => {
  if (!dateValue) return '';
  const birthDate = new Date(dateValue);
  if (Number.isNaN(birthDate.getTime())) return '';
  const diff = Date.now() - birthDate.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

const getRoleConfigs = (doctorOptions = []) => {
  const doctorSelectOptions =
    doctorOptions.length > 0
      ? doctorOptions
      : [
          { value: 'Dr. Suneth Perera', label: 'Dr. Suneth Perera (Panchakarma)' },
          { value: 'Dr. Anoma Wijesinghe', label: 'Dr. Anoma Wijesinghe (Sandhi Roga)' }
        ];

  return {
    doctor: {
      label: 'Doctor',
      heading: 'Doctor Registration',
      description: 'Register specialists and consulting doctors with their clinic, timing, and account details.',
      icon: Stethoscope,
      accent: 'emerald',
      statusOptions: ['Active', 'On Leave', 'Inactive'],
      sections: [
        section('Personal Information', 'Basic identity details for the doctor account.', [
          field('employeeId', 'Employee ID', 'text', { defaultValue: 'DOC-0001', readOnly: true }),
          field('firstName', 'First Name', 'text', { required: true, placeholder: 'Enter first name' }),
          field('lastName', 'Last Name', 'text', { required: true, placeholder: 'Enter last name' }),
          field('fullName', 'Full Name', 'text', { readOnly: true, placeholder: 'Auto generated from first and last name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('nic', 'NIC / Passport Number', 'text', { required: true, placeholder: 'Enter NIC or passport number' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'How patients and staff can reach the doctor.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('alternativeNumber', 'Alternative Number', 'text', { placeholder: 'Optional backup number' }),
          field('emailAddress', 'Email Address', 'email', { required: true, placeholder: 'doctor@example.com' }),
          field('residentialAddress', 'Residential Address', 'textarea', { rows: 4, placeholder: 'Home address or residence details' })
        ]),
        section('Professional Information', 'Clinic, specialty, and consultation details.', [
          field('medicalRegistrationNumber', 'Medical Registration Number', 'text', {
            required: true,
            placeholder: 'Enter registration number'
          }),
          field('specialization', 'Specialization', 'select', {
            required: true,
            placeholder: 'Select specialization',
            options: specializationOptions
          }),
          field('departmentClinic', 'Clinic / Department', 'select', {
            required: true,
            placeholder: 'Select clinic',
            options: clinicOptions
          }),
          field('qualifications', 'Qualifications', 'textarea', { rows: 3, placeholder: 'Degrees, diplomas, and certificates' }),
          field('university', 'University', 'text', { placeholder: 'University name' }),
          field('yearsOfExperience', 'Years of Experience', 'number', { min: 0, placeholder: '0' }),
          field('languagesSpoken', 'Languages Spoken', 'text', { placeholder: 'English, Sinhala, Tamil' }),
          field('consultationFee', 'Consultation Fee (LKR)', 'number', { required: true, min: 0, defaultValue: 0, placeholder: '0.00 (LKR)' }),
          field('availableDays', 'Available Days', 'available-days', { required: true }),
          field('consultationStartTime', 'Consultation Start Time', 'time', { required: true }),
          field('consultationEndTime', 'Consultation End Time', 'time', { required: true }),
          field('maximumPatientsPerDay', 'Maximum Patients Per Day', 'number', { required: true, min: 0, defaultValue: 0, placeholder: '0' }),
          field('biography', 'Biography / About Doctor', 'textarea', {
            rows: 4,
            placeholder: 'Short bio, experience summary, and care philosophy'
          })
        ]),
        section('Account Information', 'Login details and system access level.', [
          field('username', 'Username', 'text', { required: true, placeholder: 'Choose a username' }),
          field('password', 'Password', 'password', { required: true, placeholder: 'Create a password' }),
          field('confirmPassword', 'Confirm Password', 'password', { required: true, placeholder: 'Re-enter password' }),
          field('role', 'Role', 'text', { defaultValue: 'Doctor', readOnly: true }),
          field('status', 'Status', 'text', {
            required: true,
            defaultValue: 'Pending Approval',
            readOnly: true
          })
        ])
      ]
    },
    therapist: {
      label: 'Therapist',
      heading: 'Therapist Registration',
      description: 'Register clinic therapists and assign their department, shift, and supervisor details.',
      icon: HeartHandshake,
      accent: 'amber',
      statusOptions: ['Active', 'On Leave', 'Inactive'],
      sections: [
        section('Personal Information', 'Basic identity details for the therapist account.', [
          field('employeeId', 'Employee ID', 'text', { defaultValue: 'THR-0001', readOnly: true }),
          field('firstName', 'First Name', 'text', { required: true, placeholder: 'Enter first name' }),
          field('lastName', 'Last Name', 'text', { required: true, placeholder: 'Enter last name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('nic', 'NIC', 'text', { required: true, placeholder: 'Enter NIC number' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'How the clinic can reach the therapist.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('emailAddress', 'Email', 'email', { required: true, placeholder: 'therapist@example.com' }),
          field('address', 'Address', 'textarea', { rows: 4, placeholder: 'Residential address' })
        ]),
        section('Professional Information', 'Employment and therapy assignment details.', [
          field('qualification', 'Qualification', 'text', { required: true, placeholder: 'e.g. Diploma in Ayurvedic Therapy' }),
          field('assignedDepartment', 'Assigned Department', 'select', {
            required: true,
            placeholder: 'Select assigned department',
            options: internDepartmentOptions
          }),
          field('yearsOfExperience', 'Years of Experience', 'number', { min: 0, placeholder: '0' }),
          field('shift', 'Shift', 'select', {
            required: true,
            placeholder: 'Select shift',
            options: ['Morning', 'Evening', 'Night']
          }),
          field('supervisorDoctor', 'Supervisor (Doctor)', 'select', {
            required: true,
            placeholder: 'Select supervising doctor',
            options: doctorSelectOptions
          })
        ]),
        section('Account Information', 'Login details and access permissions.', [
          field('username', 'Username', 'text', { required: true, placeholder: 'Choose a username' }),
          field('password', 'Password', 'password', { required: true, placeholder: 'Create a password' }),
          field('confirmPassword', 'Confirm Password', 'password', { required: true, placeholder: 'Re-enter password' }),
          field('role', 'Role', 'text', { defaultValue: 'Therapist', readOnly: true }),
          field('status', 'Status', 'text', {
            required: true,
            defaultValue: 'Pending Approval',
            readOnly: true
          })
        ])
      ]
    },
    receptionist: {
      label: 'Receptionist',
      heading: 'Receptionist Registration',
      description: 'Create front-desk accounts for patient intake, booking, and daily scheduling.',
      icon: Users,
      accent: 'emerald',
      statusOptions: ['Active', 'On Leave', 'Inactive'],
      sections: [
        section('Personal Information', 'Identity details for the receptionist account.', [
          field('employeeId', 'Employee ID', 'text', { defaultValue: 'REC-0001', readOnly: true }),
          field('firstName', 'First Name', 'text', { required: true, placeholder: 'Enter first name' }),
          field('lastName', 'Last Name', 'text', { required: true, placeholder: 'Enter last name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('nic', 'NIC', 'text', { required: true, placeholder: 'Enter NIC number' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'How the reception desk can be contacted.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('emailAddress', 'Email', 'email', { required: true, placeholder: 'reception@example.com' }),
          field('address', 'Address', 'textarea', { rows: 4, placeholder: 'Residential address' })
        ]),
        section('Employment Information', 'Work history and shift details.', [
          field('qualification', 'Qualification', 'text', { placeholder: 'e.g. Diploma in Office Administration' }),
          field('yearsOfExperience', 'Years of Experience', 'number', { min: 0, placeholder: '0' }),
          field('shift', 'Shift', 'select', {
            required: true,
            placeholder: 'Select shift',
            options: ['Morning', 'Evening', 'Night']
          }),
          field('joiningDate', 'Joining Date', 'date', { required: true, defaultValue: todayValue })
        ]),
        section('Account Information', 'Username and access status.', [
          field('username', 'Username', 'text', { required: true, placeholder: 'Choose a username' }),
          field('password', 'Password', 'password', { required: true, placeholder: 'Create a password' }),
          field('confirmPassword', 'Confirm Password', 'password', { required: true, placeholder: 'Re-enter password' }),
          field('role', 'Role', 'text', { defaultValue: 'Receptionist', readOnly: true }),
          field('status', 'Status', 'text', {
            required: true,
            defaultValue: 'Pending Approval',
            readOnly: true
          })
        ])
      ]
    },
    intern: {
      label: 'Intern',
      heading: 'Ayurvedic Intern Registration',
      description: 'Set up internship profiles for students with academic and supervising doctor details.',
      icon: GraduationCap,
      accent: 'blue',
      statusOptions: ['Active', 'Completed', 'Suspended'],
      sections: [
        section('Personal Information', 'Identity details for the intern profile.', [
          field('internId', 'Intern ID', 'text', { defaultValue: 'INT-0001', readOnly: true }),
          field('firstName', 'First Name', 'text', { required: true, placeholder: 'Enter first name' }),
          field('lastName', 'Last Name', 'text', { required: true, placeholder: 'Enter last name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('nic', 'NIC', 'text', { required: true, placeholder: 'Enter NIC number' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'Contact details for the intern.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('emailAddress', 'Email', 'email', { required: true, placeholder: 'intern@example.com' }),
          field('address', 'Address', 'textarea', { rows: 4, placeholder: 'Residential address' })
        ]),
        section('Academic Information', 'Student and internship assignment details.', [
          field('university', 'University', 'text', { required: true, placeholder: 'University name' }),
          field('degreeProgram', 'Degree Program', 'text', { required: true, placeholder: 'e.g. Bachelor of Ayurveda Medicine' }),
          field('academicYear', 'Academic Year', 'text', { required: true, placeholder: 'e.g. 3rd Year' }),
          field('studentRegistrationNumber', 'Student Registration Number', 'text', {
            required: true,
            placeholder: 'Enter student registration number'
          }),
          field('internshipStartDate', 'Internship Start Date', 'date', { required: true }),
          field('internshipEndDate', 'Internship End Date', 'date', { required: true }),
          field('assignedDepartment', 'Assigned Department', 'select', {
            required: true,
            placeholder: 'Select assigned department',
            options: internDepartmentOptions
          }),
          field('supervisingDoctor', 'Supervising Doctor', 'select', {
            required: true,
            placeholder: 'Select supervising doctor',
            options: doctorSelectOptions
          })
        ]),
        section('Account Information', 'Account setup for system access.', [
          field('username', 'Username', 'text', { required: true, placeholder: 'Choose a username' }),
          field('password', 'Password', 'password', { required: true, placeholder: 'Create a password' }),
          field('confirmPassword', 'Confirm Password', 'password', { required: true, placeholder: 'Re-enter password' }),
          field('role', 'Role', 'text', { defaultValue: 'Intern', readOnly: true }),
          field('status', 'Status', 'text', {
            required: true,
            defaultValue: 'Pending Approval',
            readOnly: true
          })
        ])
      ]
    },
    admin: {
      label: 'Admin',
      heading: 'System Admin Registration',
      description: 'Create internal administrator accounts for clinic settings and user management.',
      icon: ShieldCheck,
      accent: 'amber',
      sections: [
        section('Personal Information', 'Identity details for the admin profile.', [
          field('employeeId', 'Employee ID', 'text', { defaultValue: 'ADM-0001', readOnly: true }),
          field('fullName', 'Full Name', 'text', { required: true, placeholder: 'Enter full name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('nic', 'NIC', 'text', { required: true, placeholder: 'Enter NIC number' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'Contact details for the administrator.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('emailAddress', 'Email', 'email', { required: true, placeholder: 'admin@example.com' }),
          field('address', 'Address', 'textarea', { rows: 4, placeholder: 'Residential address' })
        ]),
        section('Employment Information', 'Work details and access level.', [
          field('position', 'Position', 'text', { required: true, placeholder: 'e.g. System Administrator' }),
          field('joiningDate', 'Joining Date', 'date', { required: true, defaultValue: todayValue })
        ]),
        section('Account Information', 'Username and password.', [
          field('username', 'Username', 'text', { required: true, placeholder: 'Choose a username' }),
          field('password', 'Password', 'password', { required: true, placeholder: 'Create a password' }),
          field('confirmPassword', 'Confirm Password', 'password', { required: true, placeholder: 'Re-enter password' }),
          field('role', 'Role', 'text', { defaultValue: 'Admin', readOnly: true })
        ])
      ]
    },
    patient: {
      label: 'Patient',
      heading: 'Patient Registration',
      description: 'Register patient details with personal, medical, and emergency contact information.',
      icon: Baby,
      accent: 'emerald',
      statusOptions: ['Active', 'Inactive'],
      sections: [
        section('Personal Information', 'Core identity details for the patient profile.', [
          field('patientId', 'Patient ID', 'text', { defaultValue: 'PT-0001', readOnly: true }),
          field('firstName', 'First Name', 'text', { required: true, placeholder: 'Enter first name' }),
          field('lastName', 'Last Name', 'text', { required: true, placeholder: 'Enter last name' }),
          field('fullName', 'Full Name', 'text', { readOnly: true, placeholder: 'Auto generated from first and last name' }),
          field('gender', 'Gender', 'select', {
            required: true,
            placeholder: 'Select gender',
            options: ['Male', 'Female', 'Other']
          }),
          field('dateOfBirth', 'Date of Birth', 'date', { required: true, max: yesterdayValue }),
          field('age', 'Age', 'number', { readOnly: true, placeholder: 'Auto calculated from date of birth' }),
          field('nic', 'NIC / Passport Number', 'text', { required: true, placeholder: 'Enter NIC or passport number' }),
          field('maritalStatus', 'Marital Status', 'select', {
            placeholder: 'Select status',
            options: ['Single', 'Married', 'Divorced', 'Widowed']
          }),
          field('occupation', 'Occupation', 'text', { placeholder: 'Optional occupation' }),
          field('profilePhoto', 'Profile Photo', 'file')
        ]),
        section('Contact Information', 'The best way to reach the patient.', [
          field('mobileNumber', 'Mobile Number', 'text', { required: true, placeholder: '07X XXX XXXX' }),
          field('alternativeNumber', 'Alternative Number', 'text', { placeholder: 'Optional backup number' }),
          field('emailAddress', 'Email Address', 'email', { placeholder: 'Optional email address' }),
          field('address', 'Address', 'textarea', { required: true, rows: 4, placeholder: 'Full address' }),
          field('province', 'Province', 'select', { required: true, placeholder: 'Select province', options: provinceOptions }),
          field('district', 'District', 'select', { required: true, placeholder: 'Select district' })
        ]),
        section('Emergency Contact', 'Someone to contact in an emergency.', [
          field('contactPersonName', 'Contact Person Name', 'text', { required: true, placeholder: 'Emergency contact name' }),
          field('relationship', 'Relationship', 'text', { required: true, placeholder: 'e.g. Spouse, Son, Friend' }),
          field('emergencyMobileNumber', 'Emergency Mobile Number', 'text', {
            required: true,
            placeholder: 'Emergency contact number'
          })
        ]),
        section('Medical Information', 'Helpful medical details for first visits and treatment planning.', [
          field('bloodGroup', 'Blood Group', 'select', {
            required: true,
            placeholder: 'Select blood group',
            options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
          }),
          field('allergies', 'Allergies', 'textarea', { rows: 3, placeholder: 'Optional allergy notes' }),
          field('existingMedicalConditions', 'Existing Medical Conditions', 'textarea', {
            rows: 3,
            placeholder: 'Optional existing medical conditions'
          }),
          field('currentMedications', 'Current Medications', 'textarea', {
            rows: 3,
            placeholder: 'Optional current medicines'
          }),
          field('height', 'Height', 'text', { placeholder: 'Optional height' }),
          field('weight', 'Weight', 'text', { placeholder: 'Optional weight' })
        ]),
        section('Registration Information', 'Who registered the patient and the account status.', [
          field('registrationDate', 'Registration Date', 'date', { required: true, defaultValue: todayValue }),
          field('registeredBy', 'Registered By', 'select', {
            required: true,
            defaultValue: 'Patient (Self)',
            options: ['Patient (Self)', 'Guardian / Representative']
          }),
          field('status', 'Status', 'select', {
            required: true,
            defaultValue: 'Active',
            options: ['Active', 'Inactive']
          })
        ]),
        section('Online Access (Optional)', 'Create an account for online counseling and portal access.', [
          field('password', 'Password', 'password', { placeholder: 'Optional. Needed for online access' }),
          field('confirmPassword', 'Confirm Password', 'password', { placeholder: 'Confirm your password' })
        ])
      ]
    }
  };
};

const visibleRoleOrder = ['admin', 'doctor', 'therapist', 'intern', 'patient'];
const roleOrder = ['admin', 'doctor', 'therapist', 'intern', 'receptionist', 'patient'];

const normalizeInitialRole = (role) => (role === 'nurse' ? 'therapist' : role);

const buildInitialForm = (roleKey, configs) => {
  const config = configs[roleKey];
  const form = {};

  if (!config) return form;

  config.sections.forEach((part) => {
    part.fields.forEach((item) => {
      if (item.type === 'file') {
        form[item.name] = null;
        return;
      }

      if (item.defaultValue !== undefined) {
        form[item.name] = item.defaultValue;
        return;
      }

      if (item.type === 'select' && item.options?.length) {
        const firstOption = item.options[0];
        form[item.name] = typeof firstOption === 'object' ? firstOption.value : firstOption;
        return;
      }

      form[item.name] = '';
    });
  });

  return form;
};

const buildInitialForms = (configs) =>
  roleOrder.reduce((accumulator, roleKey) => {
    accumulator[roleKey] = buildInitialForm(roleKey, configs);
    return accumulator;
  }, {});

const computeFullName = (form) => [form.firstName, form.lastName].filter(Boolean).join(' ').trim();

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read uploaded file'));
    reader.readAsDataURL(file);
  });

const serializeForm = async (form) => {
  const entries = await Promise.all(
    Object.entries(form).map(async ([key, value]) => {
      if (value instanceof File) {
        return [key, await fileToDataUrl(value)];
      }
      return [key, value];
    })
  );

  return Object.fromEntries(entries);
};

const RegistrationPage = ({ initialRole = 'doctor', showRoleSelector = true }) => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(() => {
    const normalizedRole = normalizeInitialRole(initialRole);
    return ['doctor', 'therapist', 'receptionist', 'intern', 'admin', 'patient'].includes(normalizedRole)
      ? normalizedRole
      : 'doctor';
  });

  const [doctorList, setDoctorList] = useState([]);
  const roleConfigs = getRoleConfigs(
    doctorList.map((doc) => {
      const docName = doc.name || (doc.firstName ? `${doc.firstName} ${doc.lastName}` : 'Doctor');
      return {
        value: docName,
        label: `Dr. ${docName}${doc.specialization ? ` (${doc.specialization})` : ''}`
      };
    })
  );

  const [forms, setForms] = useState(() => buildInitialForms(roleConfigs));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign Up | MUTHUMUNI AYURVEDA SUWA MADURA';
  }, []);

  // Fetch auto-generated system IDs & active doctors list dynamically
  useEffect(() => {
    const fetchSystemData = async () => {
      try {
        const [idsRes, doctorsRes] = await Promise.allSettled([
          publicService.getRegistrationIds(),
          publicService.getSpecialists()
        ]);

        if (idsRes.status === 'fulfilled' && idsRes.value?.data) {
          const ids = idsRes.value.data;
          setForms((current) => ({
            ...current,
            doctor: { ...current.doctor, employeeId: ids.doctor?.employeeId || current.doctor.employeeId },
            therapist: { ...current.therapist, employeeId: ids.therapist?.employeeId || current.therapist.employeeId },
            receptionist: { ...current.receptionist, employeeId: ids.receptionist?.employeeId || current.receptionist.employeeId },
            admin: { ...current.admin, employeeId: ids.admin?.employeeId || current.admin.employeeId },
            intern: { ...current.intern, internId: ids.intern?.internId || current.intern.internId },
            patient: { ...current.patient, patientId: ids.patient?.patientId || current.patient.patientId }
          }));
        }

        if (doctorsRes.status === 'fulfilled' && doctorsRes.value?.data) {
          setDoctorList(doctorsRes.value.data);
        }
      } catch (err) {
        console.error('Error fetching system registration data:', err);
      }
    };

    fetchSystemData();
  }, []);

  const activeConfig = roleConfigs[selectedRole];
  const activeForm = forms[selectedRole] || {};

  const updateField = (fieldName, value) => {
    setForms((current) => {
      const nextForm = { ...current[selectedRole], [fieldName]: value };

      if (selectedRole === 'doctor' || selectedRole === 'patient') {
        if (fieldName === 'firstName' || fieldName === 'lastName') {
          nextForm.fullName = computeFullName(nextForm);
        }
      }

      return {
        ...current,
        [selectedRole]: nextForm
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Date of birth validation check: must be before today
    if (activeForm.dateOfBirth && activeForm.dateOfBirth >= todayValue) {
      toast.error('Date of Birth must be a date before today.');
      return;
    }

    if (selectedRole !== 'patient' && !activeForm.password) {
      toast.error('Password is required.');
      return;
    }

    if (activeForm.password && activeForm.password !== activeForm.confirmPassword) {
      toast.error('Password and confirm password must match.');
      return;
    }

    if (selectedRole === 'patient' && activeForm.password && !activeForm.emailAddress) {
      toast.error('Email address is required to create an online account.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = await serializeForm(activeForm);
      const response = await publicService.register({ role: selectedRole, data: payload });
      toast.success(response.message || `${activeConfig.heading} submitted successfully.`);

      if (selectedRole === 'patient') {
        navigate('/book/physical');
      } else {
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (item) => {
    const sharedValue =
      item.name === 'fullName' && (selectedRole === 'doctor' || selectedRole === 'patient')
        ? computeFullName(activeForm)
        : item.name === 'age' && selectedRole === 'patient'
          ? calculateAge(activeForm.dateOfBirth)
          : activeForm[item.name] ?? '';

    if (item.type === 'available-days') {
      const selectedDays = activeForm.availableDays
        ? activeForm.availableDays.split(',').map((d) => d.trim()).filter(Boolean)
        : [];

      const toggleDay = (day) => {
        let nextDays;
        if (selectedDays.includes(day)) {
          nextDays = selectedDays.filter((d) => d !== day);
        } else {
          nextDays = [...selectedDays, day];
        }
        updateField('availableDays', nextDays.join(', '));
      };

      return (
        <div key={item.name} className="sm:col-span-2 space-y-2">
          <label className="block text-xs font-semibold text-slate-700 tracking-wide">
            {item.label} <span className="text-[#c59218] font-normal">(Select 1 or more days)</span>{' '}
            {item.required && <span className="text-rose-500">*</span>}
          </label>
          <div className="flex flex-wrap gap-2">
            {weekdayOptions.map((day) => {
              const isSelected = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-[#143d22] text-white border-[#143d22] shadow-sm'
                      : 'bg-[#faf8f2] text-slate-700 border-[#d7ceb9] hover:border-[#c59218]'
                  }`}
                >
                  {isSelected ? '✓ ' : '+ '}
                  {day}
                </button>
              );
            })}
          </div>
          {selectedDays.length === 0 && (
            <p className="text-[11px] text-amber-600 font-medium">Please select at least one available day.</p>
          )}
        </div>
      );
    }

    if (item.type === 'file') {
      return (
        <div key={item.name} className={item.fullWidth ? 'sm:col-span-2' : ''}>
          <label className="block text-xs font-semibold text-slate-700 tracking-wide">
            {item.label} {item.required && <span className="text-rose-500">*</span>}
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#d7ceb9] bg-[#faf8f2] px-4 py-3 text-sm text-slate-500 transition hover:border-[#c59218]">
            <span>{activeForm[item.name]?.name || 'Choose a file'}</span>
            <span className="rounded-full border border-[#d7ceb9] bg-white px-3 py-1 text-xs font-semibold text-[#143d22]">
              Upload
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => updateField(item.name, e.target.files?.[0] || null)}
            />
          </label>
        </div>
      );
    }

    let options = item.options || [];
    if (item.name === 'district') {
      options = activeForm.province ? PROVINCES_AND_DISTRICTS[activeForm.province] || [] : [];
    }

    return (
      <Input
        key={item.name}
        className={item.fullWidth ? 'sm:col-span-2' : ''}
        label={item.label}
        type={item.type}
        value={sharedValue}
        onChange={(e) => {
          updateField(item.name, e.target.value);
          if (item.name === 'province') {
            updateField('district', ''); // Reset district when province changes
          }
        }}
        placeholder={item.placeholder}
        rows={item.rows}
        required={item.required}
        options={options}
        readOnly={item.readOnly}
        max={item.max}
        min={item.min}
        variant="brand"
      />
    );
  };

  const isStaffRole = ['doctor', 'therapist', 'receptionist', 'intern'].includes(selectedRole);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#faf8f2] text-slate-800 flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,61,34,0.12),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(197,146,24,0.14),transparent_28%)] pointer-events-none" />

      <PublicHeader />

      <main className="relative z-10 flex-1 px-4 sm:px-6 py-8 lg:py-10">
        <div className="mx-auto w-full max-w-5xl">
          <div className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#143d22] via-[#1f4d2d] to-[#143d22] px-6 py-8 sm:px-10 sm:py-10 text-white">
              <p className="text-xs uppercase tracking-[0.35em] text-[#d6c28d] font-semibold">Sign up</p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-tight">
                {showRoleSelector ? 'Register your account' : activeConfig.heading}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-white/80 leading-7">
                {showRoleSelector
                  ? 'Choose a role, then complete the matching form in one clean workspace.'
                  : activeConfig.description}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {showRoleSelector && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.28em] text-[#c59218] font-semibold">Choose role</p>
                    <span className="text-xs text-slate-500">Tap a role to continue</span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                    {visibleRoleOrder.map((roleKey) => {
                      const config = roleConfigs[roleKey];
                      if (!config) return null;
                      const Icon = config.icon;
                      const isActive = selectedRole === roleKey;

                      return (
                        <button
                          key={roleKey}
                          type="button"
                          onClick={() => setSelectedRole(roleKey)}
                          className={`rounded-2xl border p-4 text-left shadow-sm transition hover:shadow-md ${
                            isActive
                              ? 'border-[#143d22] bg-[#143d22] text-white'
                              : 'border-[#ebe2ce] bg-[#faf8f2] text-slate-700'
                          }`}
                        >
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                              isActive ? 'bg-white/10' : 'bg-white border border-[#ebe2ce]'
                            }`}
                          >
                            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#143d22]'}`} />
                          </div>
                          <p className="mt-4 text-sm font-semibold">{config.label}</p>
                          <p className={`mt-2 text-xs leading-5 ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                            {config.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {selectedRole === 'admin' && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                    Admin accounts are usually created by a super admin. This form still captures the details you asked
                    for so the setup flow stays consistent.
                  </div>
                )}

                {selectedRole === 'patient' && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                    Patient registration does not create a login account. It is meant to capture the clinic record
                    details first.
                  </div>
                )}

                {isStaffRole && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                    This account will be submitted to the admin for approval first. It cannot be used to sign in until
                    the admin confirms it.
                  </div>
                )}

                {activeConfig?.sections.map((part) => (
                  <div key={part.title} className="space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800">{part.title}</h2>
                      <p className="mt-1 text-xs text-slate-500">{part.description}</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {part.fields.map((item) => renderField(item))}
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#143d22] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a] disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Submit {activeConfig?.label} registration
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="border-t border-[#f0e7d6] px-6 sm:px-8 py-4 bg-[#faf8f2] flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>Already have an account?</span>
              <Link to="/login" className="font-semibold text-[#143d22] hover:text-[#c59218] transition">
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegistrationPage;
