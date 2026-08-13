const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const generatePatientId = require('../utils/generatePatientId');
const logAction = require('../utils/auditLogger');
const {
  normalizeRole,
  normalizeNic,
  isValidNicFormat,
  findNicConflict,
  resolveClinicName,
  isValidClinicName,
  formatConsultationHours,
  hasPositiveAmount,
  generateNextStaffId,
  generateRegistrationIds
} = require('../utils/registrationHelpers');

const SPECIALIST_SELECT = [
  'name',
  'email',
  'phone',
  'employeeId',
  'internId',
  'specializationSlug',
  'specialization',
  'clinic',
  'bio',
  'experienceYears',
  'education',
  'languages',
  'consultationHours',
  'consultationFee',
  'patientsPerDayLimit',
  'profileImage',
  'displayOrder'
].join(' ');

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

const sanitizeRegistrationData = (data) => {
  const registrationData = { ...data };
  delete registrationData.password;
  delete registrationData.confirmPassword;
  delete registrationData.profilePhoto;
  delete registrationData.profileImage;
  delete registrationData.employeeId;
  delete registrationData.internId;
  delete registrationData.patientId;
  return registrationData;
};

const normalizePublicRole = (role) => {
  return normalizeRole(role);
};

const buildFullName = (data) => data.fullName || [data.firstName, data.lastName].filter(Boolean).join(' ').trim();

const getDateRange = (dateValue) => {
  const baseDate = dateValue ? new Date(`${dateValue}T00:00:00`) : new Date();

  if (Number.isNaN(baseDate.getTime())) {
    return null;
  }

  const start = new Date(baseDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(baseDate);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

const aggregateBookingCounts = async (doctorIds, dateValue) => {
  if (!doctorIds.length) {
    return new Map();
  }

  const range = getDateRange(dateValue);
  if (!range) {
    return new Map();
  }

  const bookingRows = await Appointment.aggregate([
    {
      $match: {
        doctorId: { $in: doctorIds },
        date: { $gte: range.start, $lte: range.end },
        status: { $ne: 'Cancelled' }
      }
    },
    {
      $group: {
        _id: '$doctorId',
        count: { $sum: 1 }
      }
    }
  ]);

  return new Map(bookingRows.map((row) => [String(row._id), row.count]));
};

const formatSpecialist = (doctor, bookedCount = 0) => {
  const specialist = doctor.toObject ? doctor.toObject() : doctor;
  const maxDailySlots = specialist.patientsPerDayLimit || 20;

  return {
    ...specialist,
    bookedCount,
    maxDailySlots,
    availableSlots: Math.max(maxDailySlots - bookedCount, 0)
  };
};

// @desc    Preview next available registration IDs
// @route   GET /api/public/registration/ids
// @access  Public
const getRegistrationIds = async (req, res, next) => {
  try {
    const data = await generateRegistrationIds();

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active doctors for public specialist directory
// @route   GET /api/public/doctors
// @route   GET /api/public/specialists
// @access  Public
const getPublicSpecialists = async (req, res, next) => {
  try {
    const { date } = req.query;

    const doctors = await User.find({ role: 'doctor', isActive: true })
      .select(SPECIALIST_SELECT)
      .sort({ displayOrder: 1, name: 1 });

    const bookingMap = await aggregateBookingCounts(
      doctors.map((doctor) => doctor._id),
      date
    );

    const data = doctors.map((doctor) =>
      formatSpecialist(doctor, bookingMap.get(String(doctor._id)) || 0)
    );

    res.json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};

// Backwards-compatible alias for the older public endpoint name
const getPublicDoctors = getPublicSpecialists;

// @desc    Get a single public specialist profile
// @route   GET /api/public/specialists/:id
// @access  Public
const getPublicSpecialistById = async (req, res, next) => {
  try {
    const { date } = req.query;

    const doctor = await User.findOne({
      _id: req.params.id,
      role: 'doctor',
      isActive: true
    }).select(SPECIALIST_SELECT);

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Specialist not found' });
    }

    const range = getDateRange(date);
    const bookedCount = range
      ? await Appointment.countDocuments({
          doctorId: doctor._id,
          date: { $gte: range.start, $lte: range.end },
          status: { $ne: 'Cancelled' }
        })
      : 0;

    res.json({
      success: true,
      data: formatSpecialist(doctor, bookedCount)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Online channeling for public patients (registers patient if new and creates appointment)
// @route   POST /api/public/channel
// @access  Public
const publicChannelDoctor = async (req, res, next) => {
  try {
    const { fullName, nic, dob, gender, phone, address, doctorId, date, time, reason, type } = req.body;
    const normalizedNic = normalizeNic(nic);

    if (!fullName || !gender || !phone || !doctorId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Full Name, Gender, Phone, Doctor, Date, and Time are required'
      });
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
              ? 'This NIC is already registered to a patient in the system.'
              : 'This NIC is already registered to a staff account in the system.'
        });
      }
    }

    const doctor = await User.findOne({
      _id: doctorId,
      role: 'doctor',
      isActive: true
    }).select('name specialization clinic');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Selected specialist is not available' });
    }

    // 1. Check if patient exists by phone or NIC
    let patient = await Patient.findOne({
      $or: [{ phone }, ...(normalizedNic ? [{ nic: normalizedNic }] : [])]
    });

    let isNewPatient = false;
    if (!patient) {
      isNewPatient = true;
      const patientId = await generatePatientId();
      patient = await Patient.create({
        patientId,
        fullName,
        nic: normalizedNic || undefined,
        dob: dob || undefined,
        gender,
        phone,
        address,
        bloodGroup: 'Unknown'
      });

      await logAction({
        userId: null,
        action: 'PUBLIC_ONLINE_REGISTER',
        entity: 'Patient',
        entityId: patient._id,
        details: `Patient registered online via Channeling: ${fullName} (${patientId})`
      });
    }

    // 2. Create Appointment
    const appointmentType = type === 'Online' ? 'Online' : 'Physical';
    const isOnline = appointmentType === 'Online';
    
    const appointment = await Appointment.create({
      patientId: patient._id,
      doctorId,
      date,
      time,
      type: appointmentType,
      reason: reason || `${appointmentType} channeling request for ${doctor.name}`,
      status: 'Scheduled'
    });

    if (isOnline) {
      appointment.meetingLink = `/counseling-room/${appointment._id}`;
      await appointment.save();
    }

    await logAction({
      userId: null,
      action: 'PUBLIC_ONLINE_CHANNEL',
      entity: 'Appointment',
      entityId: appointment._id,
      details: `Online channeling appointment booked for ${patient.fullName} with ${doctor.name}`
    });

    res.status(201).json({
      success: true,
      message: isNewPatient ? 'Registration and booking successful!' : 'Channeling appointment booked successfully!',
      data: {
        patientId: patient.patientId,
        patientName: patient.fullName,
        doctorName: doctor.name,
        appointmentId: appointment._id,
        date: appointment.date,
        time: appointment.time
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Public role-based registration for staff and patients
// @route   POST /api/public/register
// @access  Public
const publicRegister = async (req, res, next) => {
  try {
    const { role, data = {} } = req.body;

    if (!role || !data) {
      return res.status(400).json({
        success: false,
        message: 'Role and registration data are required'
      });
    }

    const normalizedRole = normalizePublicRole(role);
    const registrationData = sanitizeRegistrationData(data);
    registrationData.source = 'public';

      if (normalizedRole === 'patient') {
      const fullName = buildFullName(data);
      const phone = data.mobileNumber || data.phone;
      const gender = data.gender;
      const normalizedNic = normalizeNic(data.nic);
      const password = data.password;
      const email = data.emailAddress || data.email;

      if (!fullName || !phone || !gender) {
        return res.status(400).json({
          success: false,
          message: 'Patient name, gender, and mobile number are required'
        });
      }

      if (password) {
        if (!email) {
          return res.status(400).json({
            success: false,
            message: 'Email address is required to create an online account'
          });
        }
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: 'This email is already registered for an account.'
          });
        }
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
                ? 'This NIC is already registered to another patient.'
                : 'This NIC is already registered to a staff account.'
          });
        }
      }

      const patientId = await generatePatientId();

      const patient = await Patient.create({
        patientId,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName,
        nic: normalizedNic || undefined,
        dob: data.dateOfBirth || data.dob || undefined,
        gender,
        phone,
        alternatePhone: data.alternativeNumber || data.alternatePhone,
        address: data.address || data.residentialAddress,
        occupation: data.occupation,
        maritalStatus: data.maritalStatus,
        district: data.district,
        province: data.province,
        bloodGroup: data.bloodGroup || 'Unknown',
        emergencyContact: {
          name: data.contactPersonName || data.emergencyContact?.name || '',
          phone: data.emergencyMobileNumber || data.emergencyContact?.phone || '',
          relationship: data.relationship || data.emergencyContact?.relationship || ''
        },
        allergies: toStringArray(data.allergies),
        medicalConditions: normalizeMedicalConditions(data.existingMedicalConditions ?? data.medicalConditions),
        currentMedications: toStringArray(data.currentMedications),
        height: data.height,
        weight: data.weight,
        profilePhoto: data.profilePhoto || data.profileImage,
        status: data.status || 'Active',
        registrationData,
        registeredBy: null
      });

      await logAction({
        userId: null,
        action: 'PUBLIC_REGISTER_PATIENT',
        entity: 'Patient',
        entityId: patient._id,
        details: `Public patient registration submitted for ${patient.fullName} (${patient.patientId})`
      });

      if (password && email) {
        const user = await User.create({
          name: fullName,
          email: email.toLowerCase(),
          password,
          role: 'patient',
          phone,
          nic: normalizedNic || undefined,
          isActive: true,
          status: 'Active'
        });
        
        await logAction({
          userId: null,
          action: 'PUBLIC_REGISTER_PATIENT_USER',
          entity: 'User',
          entityId: user._id,
          details: `Patient online account created for ${patient.fullName}`
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Patient registration submitted successfully',
        data: patient
      });
    }

    if (!['doctor', 'therapist', 'receptionist', 'intern', 'admin'].includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported role selected'
      });
    }

    const fullName = buildFullName(data) || data.name;
    const email = data.emailAddress || data.email;
    const password = data.password;
    const normalizedNic = normalizeNic(data.nic);
    const requestedClinic = data.departmentClinic || data.assignedDepartment || data.clinic;
    const resolvedClinic = resolveClinicName(requestedClinic);
    const consultationFee =
      data.consultationFee !== undefined && data.consultationFee !== '' ? Number(data.consultationFee) : undefined;
    const availableDays = data.availableDays;
    const consultationHours = formatConsultationHours(availableDays, data.consultationStartTime, data.consultationEndTime);

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required'
      });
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
              ? 'This NIC is already registered to a patient in the system.'
              : 'This NIC is already registered to a staff account in the system.'
        });
      }
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    if (normalizedRole === 'doctor') {
      if (!resolvedClinic) {
        return res.status(400).json({
          success: false,
          message: 'Please select a clinic from the list.'
        });
      }

      if (!hasPositiveAmount(consultationFee)) {
        return res.status(400).json({
          success: false,
          message: 'Consultation fee must be greater than 0.'
        });
      }

      if (!availableDays || !formatConsultationHours(availableDays, null, null)) {
        return res.status(400).json({
          success: false,
          message: 'Please select at least one available day.'
        });
      }
    }

    if (['therapist', 'intern'].includes(normalizedRole) && !resolvedClinic) {
      return res.status(400).json({
        success: false,
        message: 'Please select a clinic from the list.'
      });
    }

    const generatedId =
      normalizedRole === 'intern'
        ? await generateNextStaffId('intern')
        : await generateNextStaffId(normalizedRole);

    const status = normalizedRole === 'admin' ? 'Active' : 'Pending Approval';
    const user = await User.create({
      name: fullName,
      email,
      password,
      role: normalizedRole,
      phone: data.mobileNumber || data.phone,
      employeeId: normalizedRole === 'intern' ? undefined : generatedId,
      internId: normalizedRole === 'intern' ? generatedId : undefined,
      firstName: data.firstName,
      lastName: data.lastName,
      fullName,
      gender: data.gender,
      dateOfBirth: data.dateOfBirth || undefined,
      nic: normalizedNic || undefined,
      alternativeNumber: data.alternativeNumber,
      address: data.address || data.residentialAddress,
      specializationSlug: data.specializationSlug || String(data.specialization || '').toLowerCase().replace(/\s+/g, '-'),
      specialization: data.specialization,
      clinic: resolvedClinic || undefined,
      bio: data.biography || data.bio,
      experienceYears: data.yearsOfExperience !== undefined ? Number(data.yearsOfExperience) : undefined,
      education: toStringArray(data.qualifications || data.education),
      languages: toStringArray(data.languagesSpoken || data.languages),
      consultationHours,
      consultationFee: hasPositiveAmount(consultationFee) ? consultationFee : undefined,
      patientsPerDayLimit: data.maximumPatientsPerDay !== undefined ? Number(data.maximumPatientsPerDay) : undefined,
      profileImage: data.profilePhoto || data.profileImage,
      displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : 0,
      status,
      isActive: normalizedRole === 'admin',
      registrationData
    });

    await logAction({
      userId: null,
      action: 'PUBLIC_REGISTER_USER',
      entity: 'User',
      entityId: user._id,
      details: `Public ${normalizedRole} registration submitted for ${user.name}`
    });

    return res.status(201).json({
      success: true,
      message:
        normalizedRole === 'admin'
          ? 'Admin registration submitted successfully'
          : `${normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1)} registration submitted for admin approval`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        internId: user.internId,
        clinic: user.clinic,
        consultationFee: user.consultationFee,
        status: user.status,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicDoctors,
  getPublicSpecialists,
  getPublicSpecialistById,
  getRegistrationIds,
  publicChannelDoctor,
  publicRegister
};
