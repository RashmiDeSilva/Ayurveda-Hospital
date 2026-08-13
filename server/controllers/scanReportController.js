const ScanReport = require('../models/ScanReport');
const Patient = require('../models/Patient');
const logAction = require('../utils/auditLogger');
const fs = require('fs');
const path = require('path');

// @desc    Upload scan report
// @route   POST /api/scan-reports
// @access  Doctor, Admin
const uploadScanReport = async (req, res, next) => {
  try {
    const { patientId, scanType, hospital, scanDate, remarks } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a scan report file' });
    }

    if (!patientId || !scanType) {
      return res.status(400).json({ success: false, message: 'Patient ID and scan type are required' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const report = await ScanReport.create({
      patientId,
      scanType,
      hospital,
      scanDate: scanDate || Date.now(),
      remarks,
      fileUrl,
      originalFileName: req.file.originalname,
      uploadedBy: req.user._id
    });

    await logAction({
      userId: req.user._id,
      action: 'UPLOAD_SCAN_REPORT',
      entity: 'ScanReport',
      entityId: report._id,
      details: `Uploaded ${scanType} scan report for ${patient.fullName}`
    });

    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get scan reports for a patient
// @route   GET /api/scan-reports/patient/:patientId
// @access  Doctor, Receptionist, Admin
const getPatientScanReports = async (req, res, next) => {
  try {
    const reports = await ScanReport.find({ patientId: req.params.patientId })
      .populate('uploadedBy', 'name')
      .sort({ scanDate: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete scan report
// @route   DELETE /api/scan-reports/:id
// @access  Doctor, Admin
const deleteScanReport = async (req, res, next) => {
  try {
    const report = await ScanReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Scan report not found' });
    }

    const filePath = path.join(__dirname, '..', report.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await report.deleteOne();

    await logAction({
      userId: req.user._id,
      action: 'DELETE_SCAN_REPORT',
      entity: 'ScanReport',
      entityId: req.params.id,
      details: `Deleted ${report.scanType} scan report`
    });

    res.json({ success: true, message: 'Scan report deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadScanReport, getPatientScanReports, deleteScanReport };
