const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const logAction = require('../utils/auditLogger');

// @desc    Create standalone prescription
// @route   POST /api/prescriptions
// @access  Doctor, Admin
const createPrescription = async (req, res, next) => {
  try {
    const { patientId, visitId, medicines, generalInstructions } = req.body;

    if (!patientId || !medicines || medicines.length === 0) {
      return res.status(400).json({ success: false, message: 'Patient ID and medicines list are required' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const prescription = await Prescription.create({
      patientId,
      visitId,
      doctorId: req.user._id,
      doctorName: req.user.name,
      medicines,
      generalInstructions
    });

    await logAction({
      userId: req.user._id,
      action: 'CREATE_PRESCRIPTION',
      entity: 'Prescription',
      entityId: prescription._id,
      details: `Doctor ${req.user.name} created prescription for ${patient.fullName}`
    });

    res.status(201).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prescriptions for a patient
// @route   GET /api/prescriptions/patient/:patientId
// @access  Doctor, Receptionist, Admin
const getPatientPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.params.patientId })
      .populate('doctorId', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single prescription
// @route   GET /api/prescriptions/:id
// @access  Doctor, Receptionist, Admin
const getPrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId')
      .populate('doctorId', 'name email');

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    res.json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPrescription, getPatientPrescriptions, getPrescription };
