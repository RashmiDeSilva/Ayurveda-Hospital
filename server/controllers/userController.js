const User = require('../models/User');
const logAction = require('../utils/auditLogger');
const {
  normalizeRole,
  normalizeNic,
  isValidNicFormat,
  findNicConflict,
  resolveClinicName,
  hasPositiveAmount,
  generateNextStaffId
} = require('../utils/registrationHelpers');

// @desc    Get all users (doctors, receptionists, admins)
// @route   GET /api/users
// @access  Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new user (doctor or receptionist)
// @route   POST /api/users
// @access  Admin
const createUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      status,
      specializationSlug,
      specialization,
      clinic,
      bio,
      experienceYears,
      education,
      languages,
      consultationHours,
      patientsPerDayLimit,
      consultationFee,
      profileImage,
      displayOrder,
      isActive
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const normalizedRole = normalizeRole(role);
    const isAdminRole = normalizedRole === 'admin';
    const nextStatus = isAdminRole ? 'Active' : status || 'Active';

    const nextIsActive = isAdminRole
      ? true
      : isActive !== undefined
        ? isActive
        : !String(nextStatus).toLowerCase().includes('pending') && !String(nextStatus).toLowerCase().includes('inactive');

    const normalizedNic = normalizeNic(req.body.nic);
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

    const normalizedClinic = resolveClinicName(clinic);
    if (clinic && !normalizedClinic) {
      return res.status(400).json({
        success: false,
        message: 'Please select a clinic from the list.'
      });
    }

    const nextSystemId =
      normalizedRole === 'intern'
        ? await generateNextStaffId('intern')
        : await generateNextStaffId(normalizedRole);

    const nextConsultationFee =
      consultationFee !== undefined && consultationFee !== '' ? Number(consultationFee) : undefined;
    if (nextConsultationFee !== undefined && !hasPositiveAmount(nextConsultationFee)) {
      return res.status(400).json({
        success: false,
        message: 'Consultation fee must be greater than 0.'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: normalizedRole,
      phone,
      employeeId: normalizedRole === 'intern' ? undefined : nextSystemId,
      internId: normalizedRole === 'intern' ? nextSystemId : undefined,
      nic: normalizedNic || undefined,
      status: nextStatus,
      specializationSlug,
      specialization,
      clinic: normalizedClinic || clinic,
      bio,
      experienceYears,
      education,
      languages,
      consultationHours,
      patientsPerDayLimit,
      consultationFee: nextConsultationFee,
      profileImage,
      displayOrder,
      isActive: nextIsActive,
      registrationData: { source: 'internal' }
    });

    await logAction({
      userId: req.user._id,
      action: 'CREATE_USER',
      entity: 'User',
      entityId: user._id,
      details: `Created new user: ${user.name} (${user.role})`
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        employeeId: user.employeeId,
        internId: user.internId,
        specializationSlug: user.specializationSlug,
        specialization: user.specialization,
        clinic: user.clinic,
        bio: user.bio,
        experienceYears: user.experienceYears,
        education: user.education,
        languages: user.languages,
        consultationHours: user.consultationHours,
        consultationFee: user.consultationFee,
        patientsPerDayLimit: user.patientsPerDayLimit,
        profileImage: user.profileImage,
        displayOrder: user.displayOrder,
        status: user.status,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      role,
      phone,
      specializationSlug,
      specialization,
      clinic,
      bio,
      experienceYears,
      education,
      languages,
      consultationHours,
      patientsPerDayLimit,
      consultationFee,
      profileImage,
      displayOrder,
      status,
      isActive,
      password,
      nic
    } = req.body;

    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    const nextRole = normalizeRole(role || user.role);
    const isPromotingToAdmin = nextRole === 'admin' && user.role !== 'admin';

    user.role = nextRole;
    user.phone = phone !== undefined ? phone : user.phone;
    user.specializationSlug = specializationSlug !== undefined ? specializationSlug : user.specializationSlug;
    user.specialization = specialization !== undefined ? specialization : user.specialization;
    const normalizedClinic = clinic !== undefined ? resolveClinicName(clinic) : user.clinic;
    if (clinic !== undefined && clinic && !normalizedClinic) {
      return res.status(400).json({ success: false, message: 'Please select a clinic from the list.' });
    }
    user.clinic = clinic !== undefined ? normalizedClinic || clinic : user.clinic;
    user.bio = bio !== undefined ? bio : user.bio;
    user.experienceYears = experienceYears !== undefined ? experienceYears : user.experienceYears;
    user.education = education !== undefined ? education : user.education;
    user.languages = languages !== undefined ? languages : user.languages;
    user.consultationHours = consultationHours !== undefined ? consultationHours : user.consultationHours;
    user.patientsPerDayLimit = patientsPerDayLimit !== undefined ? patientsPerDayLimit : user.patientsPerDayLimit;
    if (consultationFee !== undefined) {
      const nextConsultationFee = consultationFee === '' ? undefined : Number(consultationFee);
      if (nextConsultationFee !== undefined && !hasPositiveAmount(nextConsultationFee)) {
        return res.status(400).json({ success: false, message: 'Consultation fee must be greater than 0.' });
      }
      user.consultationFee = nextConsultationFee;
    }
    user.profileImage = profileImage !== undefined ? profileImage : user.profileImage;
    user.displayOrder = displayOrder !== undefined ? displayOrder : user.displayOrder;
    if (nic !== undefined) {
      const normalizedNic = normalizeNic(nic);
      if (normalizedNic && !isValidNicFormat(normalizedNic)) {
        return res.status(400).json({
          success: false,
          message: 'NIC must be 12 digits, 15 digits, or 9 digits followed by V/X.'
        });
      }

      if (normalizedNic) {
        const nicConflict = await findNicConflict(normalizedNic, { ignoreUserId: user._id });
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

      user.nic = normalizedNic || undefined;
    }

    if (!user.employeeId && nextRole !== 'intern') {
      user.employeeId = await generateNextStaffId(nextRole);
    }
    if (!user.internId && nextRole === 'intern') {
      user.internId = await generateNextStaffId('intern');
    }
    if (isPromotingToAdmin) {
      user.status = 'Active';
      user.isActive = true;
    } else {
      user.status = status !== undefined ? status : user.status;
      if (isActive !== undefined) {
        user.isActive = isActive;
      } else if (status !== undefined) {
        const statusText = String(status).toLowerCase();
        if (statusText.includes('pending') || statusText.includes('inactive')) {
          user.isActive = false;
        } else if (statusText.includes('active')) {
          user.isActive = true;
        }
      }
    }
    if (password) user.password = password;
    if (isPromotingToAdmin) {
      user.registrationData = { ...(user.registrationData || {}), source: 'internal' };
    }

    await user.save();

    await logAction({
      userId: req.user._id,
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: user._id,
      details: `Updated user: ${user.name}`
    });

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        employeeId: user.employeeId,
        internId: user.internId,
        specializationSlug: user.specializationSlug,
        specialization: user.specialization,
        clinic: user.clinic,
        bio: user.bio,
        experienceYears: user.experienceYears,
        education: user.education,
        languages: user.languages,
        consultationHours: user.consultationHours,
        consultationFee: user.consultationFee,
        patientsPerDayLimit: user.patientsPerDayLimit,
        profileImage: user.profileImage,
        displayOrder: user.displayOrder,
        status: user.status,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve pending user
// @route   PATCH /api/users/:id/approve
// @access  Admin
const approveUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = 'Active';
    user.isActive = true;
    await user.save();

    await logAction({
      userId: req.user._id,
      action: 'APPROVE_USER',
      entity: 'User',
      entityId: user._id,
      details: `Approved user account for ${user.email} (${user.role})`
    });

    res.json({
      success: true,
      message: 'User approved successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status / Delete user
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    await logAction({
      userId: req.user._id,
      action: 'TOGGLE_USER_STATUS',
      entity: 'User',
      entityId: user._id,
      details: `User status set to ${user.isActive ? 'Active' : 'Inactive'} for ${user.email}`
    });

    res.json({
      success: true,
      message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser, approveUser };
