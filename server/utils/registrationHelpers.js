const User = require('../models/User');
const Patient = require('../models/Patient');

const CLINIC_NAMES = [
  'Panchakarma Unit',
  'Sandhi Roga Clinic',
  'Twak Roga Clinic',
  'Prameha Clinic',
  'Vatha Roga Clinic',
  'Pain Management Clinic',
  'Sthree Roga Clinic',
  'Prasuti Tantra',
  'Wellness Clinic'
];

const STAFF_ID_PREFIXES = {
  doctor: 'DOC',
  therapist: 'THR',
  receptionist: 'REC',
  admin: 'ADM',
  intern: 'INT'
};

const STAFF_ID_FIELD_NAMES = {
  doctor: 'employeeId',
  therapist: 'employeeId',
  receptionist: 'employeeId',
  admin: 'employeeId',
  intern: 'internId'
};

const NIC_PATTERN = /^(?:\d{15}|\d{12}|\d{9}[VX])$/i;

const normalizeText = (value) => String(value ?? '').trim();

const normalizeRole = (role) => {
  const normalizedRole = normalizeText(role).toLowerCase();
  return normalizedRole === 'nurse' ? 'therapist' : normalizedRole;
};

const normalizeNic = (value) => normalizeText(value).toUpperCase();

const isValidNicFormat = (value) => {
  const nic = normalizeNic(value);
  return Boolean(nic) && NIC_PATTERN.test(nic);
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findNicConflict = async (nic, { ignoreUserId, ignorePatientId } = {}) => {
  const normalizedNic = normalizeNic(nic);

  if (!normalizedNic) {
    return null;
  }

  const nicPattern = new RegExp(`^${escapeRegExp(normalizedNic)}$`, 'i');
  const userQuery = { nic: nicPattern };
  const patientQuery = { nic: nicPattern };

  if (ignoreUserId) {
    userQuery._id = { $ne: ignoreUserId };
  }

  if (ignorePatientId) {
    patientQuery._id = { $ne: ignorePatientId };
  }

  const [userConflict, patientConflict] = await Promise.all([
    User.findOne(userQuery).select('_id name role email nic'),
    Patient.findOne(patientQuery).select('_id fullName patientId nic')
  ]);

  if (userConflict) {
    return { collection: 'User', record: userConflict };
  }

  if (patientConflict) {
    return { collection: 'Patient', record: patientConflict };
  }

  return null;
};

const resolveClinicName = (value) => {
  const normalizedClinic = normalizeText(value);
  if (!normalizedClinic) {
    return '';
  }

  return (
    CLINIC_NAMES.find((clinic) => clinic.toLowerCase() === normalizedClinic.toLowerCase()) || ''
  );
};

const isValidClinicName = (value) => Boolean(resolveClinicName(value));

const normalizeDayList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeText(item)).filter(Boolean);
  }

  if (!value) {
    return [];
  }

  return String(value)
    .split(/[,;|\n]+/)
    .map((item) => normalizeText(item))
    .filter(Boolean);
};

const formatConsultationHours = (availableDays, startTime, endTime) => {
  const segments = [];
  const days = normalizeDayList(availableDays);

  if (days.length) {
    segments.push(days.join(', '));
  }

  if (startTime) {
    segments.push(normalizeText(startTime));
  }

  if (endTime) {
    segments.push(normalizeText(endTime));
  }

  return segments.length ? segments.join(' | ') : undefined;
};

const hasPositiveAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0;
};

const getStaffIdFieldName = (role) => {
  const normalizedRole = normalizeRole(role);
  return STAFF_ID_FIELD_NAMES[normalizedRole] || 'employeeId';
};

const generateNextSequentialId = async ({ model, fieldName, prefix, query = {} }) => {
  const lastRecord = await model
    .findOne({
      ...query,
      [fieldName]: { $regex: new RegExp(`^${escapeRegExp(prefix)}-\\d+$`) }
    })
    .sort({ [fieldName]: -1 })
    .select(fieldName);

  const lastValue = lastRecord?.[fieldName];

  if (!lastValue) {
    return `${prefix}-0001`;
  }

  const match = String(lastValue).match(new RegExp(`^${escapeRegExp(prefix)}-(\\d+)$`));
  if (!match) {
    const total = await model.countDocuments({
      ...query,
      [fieldName]: { $exists: true, $ne: '' }
    });
    return `${prefix}-${String(total + 1).padStart(4, '0')}`;
  }

  return `${prefix}-${String(parseInt(match[1], 10) + 1).padStart(4, '0')}`;
};

const generateNextStaffId = async (role) => {
  const normalizedRole = normalizeRole(role);
  const prefix = STAFF_ID_PREFIXES[normalizedRole];

  if (!prefix) {
    throw new Error(`Unsupported role for ID generation: ${role}`);
  }

  return generateNextSequentialId({
    model: User,
    fieldName: getStaffIdFieldName(normalizedRole),
    prefix,
    query: { role: normalizedRole }
  });
};

const generatePatientId = async () =>
  generateNextSequentialId({
    model: Patient,
    fieldName: 'patientId',
    prefix: 'PT'
  });

const generateRegistrationIds = async () => {
  const [doctorId, therapistId, receptionistId, adminId, internId, patientId] = await Promise.all([
    generateNextStaffId('doctor'),
    generateNextStaffId('therapist'),
    generateNextStaffId('receptionist'),
    generateNextStaffId('admin'),
    generateNextStaffId('intern'),
    generatePatientId()
  ]);

  return {
    doctor: { employeeId: doctorId },
    therapist: { employeeId: therapistId },
    receptionist: { employeeId: receptionistId },
    admin: { employeeId: adminId },
    intern: { internId },
    patient: { patientId }
  };
};

module.exports = {
  CLINIC_NAMES,
  normalizeRole,
  normalizeNic,
  isValidNicFormat,
  findNicConflict,
  resolveClinicName,
  isValidClinicName,
  normalizeDayList,
  formatConsultationHours,
  hasPositiveAmount,
  getStaffIdFieldName,
  generateNextSequentialId,
  generateNextStaffId,
  generatePatientId,
  generateRegistrationIds
};
