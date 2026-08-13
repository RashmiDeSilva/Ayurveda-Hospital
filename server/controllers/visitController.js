const Visit = require('../models/Visit');
const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const logAction = require('../utils/auditLogger');

// @desc    Create new clinic visit record
// @route   POST /api/visits
// @access  Doctor, Admin
const createVisit = async (req, res, next) => {
  try {
    const { patientId, symptoms, diagnosis, treatment, medicines, notes, followUpDate } = req.body;

    if (!patientId || !diagnosis) {
      return res.status(400).json({ success: false, message: 'Patient ID and diagnosis are required' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const visit = await Visit.create({
      patientId,
      doctorId: req.user._id,
      doctorName: req.user.name,
      visitDate: new Date(),
      symptoms: Array.isArray(symptoms) ? symptoms : symptoms ? symptoms.split(',').map(s => s.trim()) : [],
      diagnosis,
      treatment,
      medicines: Array.isArray(medicines) ? medicines : [],
      notes,
      followUpDate
    });

    // If medicines are attached to the visit, automatically generate a prescription record
    if (Array.isArray(medicines) && medicines.length > 0) {
      await Prescription.create({
        visitId: visit._id,
        patientId,
        doctorId: req.user._id,
        doctorName: req.user.name,
        medicines: medicines.map(m => ({
          medicineName: m.name || m.medicineName,
          dosage: m.dosage,
          frequency: m.frequency,
          duration: m.duration,
          instructions: m.instructions
        })),
        generalInstructions: notes
      });
    }

    await logAction({
      userId: req.user._id,
      action: 'ADD_VISIT',
      entity: 'Visit',
      entityId: visit._id,
      details: `Doctor ${req.user.name} added visit for patient ${patient.fullName}`
    });

    res.status(201).json({
      success: true,
      data: visit
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get visits for a patient
// @route   GET /api/visits/patient/:patientId
// @access  Doctor, Receptionist, Admin
const getPatientVisits = async (req, res, next) => {
  try {
    const visits = await Visit.find({ patientId: req.params.patientId })
      .populate('doctorId', 'name email role')
      .sort({ visitDate: -1 });

    res.json({
      success: true,
      count: visits.length,
      data: visits
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single visit details
// @route   GET /api/visits/:id
// @access  Doctor, Admin
const getVisit = async (req, res, next) => {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate('patientId')
      .populate('doctorId', 'name email');

    if (!visit) {
      return res.status(404).json({ success: false, message: 'Visit record not found' });
    }

    res.json({
      success: true,
      data: visit
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createVisit, getPatientVisits, getVisit };
