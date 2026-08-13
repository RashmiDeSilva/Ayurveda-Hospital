const mongoose = require('mongoose');

const bloodReportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    reportName: {
      type: String,
      required: [true, 'Report name is required'],
      trim: true
    },
    labName: {
      type: String,
      trim: true
    },
    reportDate: {
      type: Date,
      default: Date.now
    },
    remarks: {
      type: String
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required']
    },
    originalFileName: {
      type: String
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('BloodReport', bloodReportSchema);
