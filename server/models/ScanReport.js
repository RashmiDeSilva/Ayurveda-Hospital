const mongoose = require('mongoose');

const scanReportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    scanType: {
      type: String,
      enum: ['X-ray', 'MRI', 'CT Scan', 'Ultrasound', 'ECG', 'Other'],
      required: [true, 'Scan type is required']
    },
    hospital: {
      type: String,
      trim: true
    },
    scanDate: {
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

module.exports = mongoose.model('ScanReport', scanReportSchema);
