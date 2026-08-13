const BloodReport = require('../models/BloodReport');
const Patient = require('../models/Patient');
const logAction = require('../utils/auditLogger');
const fs = require('fs');
const path = require('path');

// @desc    Upload blood report
// @route   POST /api/blood-reports
// @access  Doctor, Admin
const uploadBloodReport = async (req, res, next) => {
  try {
    const { patientId, reportName, labName, reportDate, remarks } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a blood report file' });
    }

    if (!patientId || !reportName) {
      return res.status(400).json({ success: false, message: 'Patient ID and report name are required' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Relative URL path accessible by client
    const fileUrl = `/uploads/${req.file.filename}`;

    const report = await BloodReport.create({
      patientId,
      reportName,
      labName,
      reportDate: reportDate || Date.now(),
      remarks,
      fileUrl,
      originalFileName: req.file.originalname,
      uploadedBy: req.user._id
    });

    await logAction({
      userId: req.user._id,
      action: 'UPLOAD_BLOOD_REPORT',
      entity: 'BloodReport',
      entityId: report._id,
      details: `Uploaded blood report '${reportName}' for ${patient.fullName}`
    });

    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get blood reports for a patient
// @route   GET /api/blood-reports/patient/:patientId
// @access  Doctor, Receptionist, Admin
const getPatientBloodReports = async (req, res, next) => {
  try {
    const reports = await BloodReport.find({ patientId: req.params.patientId })
      .populate('uploadedBy', 'name')
      .sort({ reportDate: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete blood report
// @route   DELETE /api/blood-reports/:id
// @access  Doctor, Admin
const deleteBloodReport = async (req, res, next) => {
  try {
    const report = await BloodReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Try deleting physical file
    const filePath = path.join(__dirname, '..', report.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await report.deleteOne();

    await logAction({
      userId: req.user._id,
      action: 'DELETE_BLOOD_REPORT',
      entity: 'BloodReport',
      entityId: req.params.id,
      details: `Deleted blood report '${report.reportName}'`
    });

    res.json({ success: true, message: 'Blood report deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadBloodReport, getPatientBloodReports, deleteBloodReport };
