const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const logAction = require('../utils/auditLogger');

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Receptionist, Doctor, Admin
const createAppointment = async (req, res, next) => {
  try {
    const { patientId, doctorId, date, time, reason } = req.body;

    if (!patientId || !doctorId || !date || !time) {
      return res.status(400).json({ success: false, message: 'Patient, Doctor, Date, and Time are required' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const appointmentType = req.body.type || 'Physical';
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date,
      time,
      type: appointmentType,
      reason,
      createdBy: req.user._id
    });

    if (appointmentType === 'Online') {
      appointment.meetingLink = `/counseling-room/${appointment._id}`;
      await appointment.save();
    }

    await logAction({
      userId: req.user._id,
      action: 'CREATE_APPOINTMENT',
      entity: 'Appointment',
      entityId: appointment._id,
      details: `Scheduled appointment for ${patient.fullName} on ${date} at ${time}`
    });

    res.status(201).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments list (with date/doctor filters)
// @route   GET /api/appointments
// @access  Doctor, Receptionist, Admin
const getAppointments = async (req, res, next) => {
  try {
    const { doctorId, date, status } = req.query;

    let query = {};
    if (doctorId) query.doctorId = doctorId;
    if (status) query.status = status;

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'fullName patientId phone nic bloodGroup')
      .populate('doctorId', 'name email role')
      .sort({ date: 1, time: 1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment details or status
// @route   PUT /api/appointments/:id
// @access  Receptionist, Doctor, Admin
const updateAppointment = async (req, res, next) => {
  try {
    let appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('patientId', 'fullName phone');

    await logAction({
      userId: req.user._id,
      action: 'UPDATE_APPOINTMENT',
      entity: 'Appointment',
      entityId: appointment._id,
      details: `Updated appointment status to ${appointment.status}`
    });

    res.json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status directly
// @route   PATCH /api/appointments/:id/status
// @access  Doctor, Receptionist, Admin
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Scheduled', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAppointment, getAppointments, updateAppointment, updateAppointmentStatus };
