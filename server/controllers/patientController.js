const User = require('../models/User');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');
const Prescription = require('../models/Prescription');
const BloodReport = require('../models/BloodReport');
const ScanReport = require('../models/ScanReport');
const Appointment = require('../models/Appointment');
const generatePatientId = require('../utils/generatePatientId');
const logAction = require('../utils/auditLogger');
const {
  normalizeNic,
  isValidNicFormat,
  findNicConflict
} = require('../utils/registrationHelpers');

const toStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (!value) {
    return [];
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeMedicalConditions = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === 'object') {
          const conditionName = String(item.conditionName || item.name || '').trim();
          if (!conditionName) return null;

          return {
            conditionName,
            diagnosedDate: item.diagnosedDate || undefined,
            status: item.status || 'Active',
            notes: item.notes || ''
          };
        }

        const conditionName = String(item).trim();
        if (!conditionName) return null;

        return {
          conditionName,
          status: 'Active'
        };
      })
      .filter(Boolean);
  }

  return String(value || '')
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((conditionName) => ({
      conditionName,
      status: 'Active'
    }));
};

const toOptionalText = (value) => {
  if (value === undefined || value === null) return undefined;
  const text = String(value).trim();
  return text || undefined;
};

const buildRegistrationSnapshot = (body) => {
  const snapshot = { ...body };
  delete snapshot.password;
  delete snapshot.confirmPassword;
  return snapshot;
};

// @desc    Register a new patient
// @route   POST /api/patients
// @access  Receptionist, Admin
const registerPatient = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      fullName,
      nic,
      dob,
      gender,
      phone,
      alternatePhone,
      address,
      occupation,
      maritalStatus,
      district,
      province,
      bloodGroup,
      allergies,
      medicalConditions,
      existingMedicalConditions,
      currentMedications,
      height,
      weight,
      profilePhoto,
      status,
      emergencyContact,
      registrationData
    } = req.body;
    const normalizedNic = normalizeNic(nic);

    if (!fullName || !gender || !phone) {
      return res.status(400).json({ success: false, message: 'Full name, gender, and telephone number are required' });
    }

    if (normalizedNic && !isValidNicFormat(normalizedNic)) {
      return res.status(400).json({
        success: false,
        message: 'NIC must be 12 digits, 15 digits, or 9 digits followed by V/X.'
      });
    }

    if (normalizedNic) {
      const nicConflict = await findNicConflict(normalizedNic);
      if (nicConflict) {
        return res.status(400).json({
          success: false,
          message:
            nicConflict.collection === 'Patient'
              ? 'This NIC is already registered to another patient in the system.'
              : 'This NIC is already registered to a staff account in the system.'
        });
      }
    }

    const patientId = await generatePatientId();

    const patient = await Patient.create({
      patientId,
      firstName,
      lastName,
      fullName,
      nic: normalizedNic || undefined,
      dob,
      gender,
      phone,
      alternatePhone,
      address,
      occupation,
      maritalStatus,
      district,
      province,
      bloodGroup,
      allergies: toStringArray(allergies),
      medicalConditions: normalizeMedicalConditions(medicalConditions ?? existingMedicalConditions),
      currentMedications: toStringArray(currentMedications),
      height,
      weight,
      profilePhoto,
      status: status || 'Active',
      emergencyContact: emergencyContact || undefined,
      registrationData: registrationData || req.body,
      registeredBy: req.user._id
    });

    await logAction({
      userId: req.user._id,
      action: 'REGISTER_PATIENT',
      entity: 'Patient',
      entityId: patient._id,
      details: `Registered patient: ${patient.fullName} (${patient.patientId})`
    });

    res.status(201).json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients (paginated, with search query)
// @route   GET /api/patients
// @access  Doctor, Receptionist, Admin
const getPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let query = {};
    if (search) {
      query = {
        $or: [
          { phone: { $regex: search, $options: 'i' } },
          { patientId: { $regex: search, $options: 'i' } },
          { nic: { $regex: search, $options: 'i' } },
          { fullName: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: patients.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: patients
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search patients by phone, ID, NIC or Name
// @route   GET /api/patients/search
// @access  Doctor, Receptionist, Admin
const searchPatients = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query || query.trim() === '') {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const searchRegex = new RegExp(query.trim(), 'i');

    const patients = await Patient.find({
      $or: [
        { phone: searchRegex },
        { patientId: searchRegex },
        { nic: searchRegex },
        { fullName: searchRegex }
      ]
    }).limit(10);

    res.json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single patient details
// @route   GET /api/patients/:id
// @access  Doctor, Receptionist, Admin
const getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complete patient medical profile (Visits, Prescriptions, Reports)
// @route   GET /api/patients/:id/full
// @access  Doctor, Admin
const getFullPatientProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const [visits, prescriptions, bloodReports, scanReports] = await Promise.all([
      Visit.find({ patientId: patient._id }).sort({ visitDate: -1 }),
      Prescription.find({ patientId: patient._id }).sort({ createdAt: -1 }),
      BloodReport.find({ patientId: patient._id }).sort({ reportDate: -1 }),
      ScanReport.find({ patientId: patient._id }).sort({ scanDate: -1 })
    ]);

    await logAction({
      userId: req.user._id,
      action: 'VIEW_PATIENT_PROFILE',
      entity: 'Patient',
      entityId: patient._id,
      details: `Clinical staff viewed complete profile for ${patient.fullName}`
    });

    res.json({
      success: true,
      data: {
        patient,
        medicalHistory: patient.medicalConditions || [],
        allergies: patient.allergies || [],
        visits,
        prescriptions,
        bloodReports,
        scanReports
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient information
// @route   PUT /api/patients/:id
// @access  Receptionist, Doctor, Admin
const updatePatient = async (req, res, next) => {
  try {
    let patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Process medicalConditions or allergies if provided as arrays
    if (req.body.allergies && typeof req.body.allergies === 'string') {
      req.body.allergies = req.body.allergies.split(',').map(s => s.trim());
    }

    if (req.body.nic !== undefined) {
      const normalizedNic = normalizeNic(req.body.nic);
      if (normalizedNic && !isValidNicFormat(normalizedNic)) {
        return res.status(400).json({
          success: false,
          message: 'NIC must be 12 digits, 15 digits, or 9 digits followed by V/X.'
        });
      }

      if (normalizedNic) {
        const nicConflict = await findNicConflict(normalizedNic, { ignorePatientId: patient._id });
        if (nicConflict) {
          return res.status(400).json({
            success: false,
            message:
              nicConflict.collection === 'Patient'
                ? 'This NIC is already registered to another patient in the system.'
                : 'This NIC is already registered to a staff account in the system.'
          });
        }
      }

      req.body.nic = normalizedNic || undefined;
    }

    patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await logAction({
      userId: req.user._id,
      action: 'UPDATE_PATIENT',
      entity: 'Patient',
      entityId: patient._id,
      details: `Updated details for patient ${patient.fullName}`
    });

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient medical details only
// @route   PATCH /api/patients/:id/medical
// @access  Doctor, Nurse, Intern, Admin
const updatePatientMedical = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const { bloodGroup, allergies, medicalConditions, currentMedications, height, weight } = req.body;

    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (allergies !== undefined) patient.allergies = toStringArray(allergies);
    if (medicalConditions !== undefined) {
      patient.medicalConditions = normalizeMedicalConditions(medicalConditions);
    }
    if (currentMedications !== undefined) patient.currentMedications = toStringArray(currentMedications);
    if (height !== undefined) patient.height = height;
    if (weight !== undefined) patient.weight = weight;

    await patient.save();

    await logAction({
      userId: req.user._id,
      action: 'UPDATE_PATIENT_MEDICAL',
      entity: 'Patient',
      entityId: patient._id,
      details: `Updated medical details for patient ${patient.fullName}`
    });

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged in patient's own profile
// @route   PATCH /api/patient/me
// @access  Private (Patient only)
const updateMyPatientProfile = async (req, res, next) => {
  try {
    const user = req.user;
    if (user.role !== 'patient') {
      return res.status(403).json({ success: false, message: 'Access denied. Patient role required.' });
    }

    const currentNic = normalizeNic(user.nic);
    const patient = await Patient.findOne({
      $or: [
        { phone: user.phone },
        ...(currentNic ? [{ nic: currentNic }] : [])
      ]
    });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient record not found for this account.' });
    }

    const {
      firstName,
      lastName,
      fullName,
      nic,
      dob,
      gender,
      phone,
      alternatePhone,
      address,
      occupation,
      maritalStatus,
      district,
      province,
      bloodGroup,
      allergies,
      medicalConditions,
      existingMedicalConditions,
      currentMedications,
      height,
      weight,
      profilePhoto,
      status,
      contactPersonName,
      relationship,
      emergencyMobileNumber,
      emergencyContact,
      emailAddress
    } = req.body;

    const nextFullName = toOptionalText(fullName) || [firstName, lastName].filter(Boolean).join(' ').trim() || patient.fullName;
    const nextPhone = toOptionalText(phone) || patient.phone;
    const nextNic = nic !== undefined ? normalizeNic(nic) : patient.nic;
    const nextEmail = toOptionalText(emailAddress)?.toLowerCase() || user.email;
    const nextDob = dob !== undefined ? dob || undefined : patient.dob;

    if (nextNic && !isValidNicFormat(nextNic)) {
      return res.status(400).json({
        success: false,
        message: 'NIC must be 12 digits, 15 digits, or 9 digits followed by V/X.'
      });
    }

    if (nextNic) {
      const nicConflict = await findNicConflict(nextNic, {
        ignoreUserId: user._id,
        ignorePatientId: patient._id
      });
      if (nicConflict) {
        return res.status(400).json({
          success: false,
          message:
            nicConflict.collection === 'Patient'
              ? 'This NIC is already registered to another patient in the system.'
              : 'This NIC is already registered to a staff account in the system.'
        });
      }
    }

    if (nextEmail && nextEmail !== user.email) {
      const emailConflict = await User.findOne({ email: nextEmail, _id: { $ne: user._id } }).select('_id');
      if (emailConflict) {
        return res.status(400).json({
          success: false,
          message: 'This email is already registered for another account.'
        });
      }
    }

    const nextEmergency = emergencyContact && typeof emergencyContact === 'object' ? emergencyContact : {};
    const nextAllergies = allergies !== undefined ? toStringArray(allergies) : patient.allergies;
    const nextMedicalConditions =
      medicalConditions !== undefined
        ? normalizeMedicalConditions(medicalConditions)
        : existingMedicalConditions !== undefined
          ? normalizeMedicalConditions(existingMedicalConditions)
          : patient.medicalConditions;
    const nextCurrentMedications = currentMedications !== undefined ? toStringArray(currentMedications) : patient.currentMedications;

    patient.firstName = firstName !== undefined ? firstName : patient.firstName;
    patient.lastName = lastName !== undefined ? lastName : patient.lastName;
    patient.fullName = nextFullName;
    patient.nic = nextNic || undefined;
    patient.dob = nextDob;
    patient.gender = gender !== undefined ? gender : patient.gender;
    patient.phone = nextPhone;
    patient.alternatePhone = alternatePhone !== undefined ? alternatePhone : patient.alternatePhone;
    patient.address = address !== undefined ? address : patient.address;
    patient.occupation = occupation !== undefined ? occupation : patient.occupation;
    patient.maritalStatus = maritalStatus !== undefined ? maritalStatus : patient.maritalStatus;
    patient.district = district !== undefined ? district : patient.district;
    patient.province = province !== undefined ? province : patient.province;
    patient.bloodGroup = bloodGroup !== undefined ? bloodGroup : patient.bloodGroup;
    patient.allergies = nextAllergies;
    patient.medicalConditions = nextMedicalConditions;
    patient.currentMedications = nextCurrentMedications;
    patient.height = height !== undefined ? height : patient.height;
    patient.weight = weight !== undefined ? weight : patient.weight;
    patient.profilePhoto = profilePhoto !== undefined ? profilePhoto : patient.profilePhoto;
    patient.status = status !== undefined ? status : patient.status;
    patient.emergencyContact = {
      name: contactPersonName !== undefined ? contactPersonName : nextEmergency.name || patient.emergencyContact?.name || '',
      phone:
        emergencyMobileNumber !== undefined
          ? emergencyMobileNumber
          : nextEmergency.phone || patient.emergencyContact?.phone || '',
      relationship:
        relationship !== undefined
          ? relationship
          : nextEmergency.relationship || patient.emergencyContact?.relationship || ''
    };
    patient.registrationData = {
      ...(patient.registrationData || {}),
      ...buildRegistrationSnapshot(req.body),
      source: patient.registrationData?.source || 'patient-portal',
      updatedFrom: 'patient-portal'
    };

    await patient.save();

    user.name = nextFullName;
    user.fullName = nextFullName;
    user.firstName = firstName !== undefined ? firstName : user.firstName;
    user.lastName = lastName !== undefined ? lastName : user.lastName;
    user.email = nextEmail;
    user.phone = nextPhone;
    user.nic = nextNic || undefined;
    user.gender = gender !== undefined ? gender : user.gender;
    user.dateOfBirth = nextDob || user.dateOfBirth;
    user.address = address !== undefined ? address : user.address;
    user.registrationData = {
      ...(user.registrationData || {}),
      source: 'patient-portal',
      patientId: patient.patientId
    };

    await user.save();

    await logAction({
      userId: user._id,
      action: 'UPDATE_MY_PATIENT_PROFILE',
      entity: 'Patient',
      entityId: patient._id,
      details: `Patient updated own profile: ${patient.fullName} (${patient.patientId})`
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        profile: patient,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          nic: user.nic
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add or update medical history condition
// @route   POST /api/patients/:id/medical-history
// @access  Doctor, Admin
const addMedicalCondition = async (req, res, next) => {
  try {
    const { conditionName, diagnosedDate, status, notes } = req.body;
    if (!conditionName) {
      return res.status(400).json({ success: false, message: 'Condition name is required' });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    patient.medicalConditions.push({ conditionName, diagnosedDate, status, notes });
    await patient.save();

    await logAction({
      userId: req.user._id,
      action: 'ADD_MEDICAL_CONDITION',
      entity: 'Patient',
      entityId: patient._id,
      details: `Added condition ${conditionName} to ${patient.fullName}`
    });

    res.json({
      success: true,
      data: patient.medicalConditions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in patient's profile and appointments
// @route   GET /api/patient/me
// @access  Private (Patient only)
const getMyPatientProfile = async (req, res, next) => {
  try {
    const user = req.user;
    if (user.role !== 'patient') {
      return res.status(403).json({ success: false, message: 'Access denied. Patient role required.' });
    }

    // Find patient by matching phone or NIC
    const patient = await Patient.findOne({
      $or: [
        { phone: user.phone },
        ...(user.nic ? [{ nic: user.nic }] : [])
      ]
    });

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient record not found for this account.' });
    }

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, time: -1 });

    const visits = await Visit.find({ patientId: patient._id })
      .populate('doctorId', 'name specialization')
      .sort({ visitDate: -1 });

    res.json({
      success: true,
      data: {
        profile: patient,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          nic: user.nic
        },
        appointments,
        visits
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerPatient,
  getPatients,
  searchPatients,
  getPatient,
  getFullPatientProfile,
  updatePatient,
  updatePatientMedical,
  addMedicalCondition,
  updateMyPatientProfile,
  getMyPatientProfile
};
