const mongoose = require('mongoose');

const medicineItemSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true }, // e.g. '10ml', '2 tablets'
  frequency: { type: String, required: true }, // e.g. 'Twice daily after meals'
  duration: { type: String, required: true }, // e.g. '7 days'
  instructions: { type: String } // e.g. 'Take with warm water'
});

const prescriptionSchema = new mongoose.Schema(
  {
    visitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visit'
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    doctorName: {
      type: String
    },
    medicines: [medicineItemSchema],
    generalInstructions: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);
