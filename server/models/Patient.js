const mongoose = require('mongoose');

const medicalConditionSchema = new mongoose.Schema({
  conditionName: { type: String, required: true },
  diagnosedDate: { type: Date },
  status: { type: String, enum: ['Active', 'Managed', 'Resolved'], default: 'Active' },
  notes: { type: String }
});

const patientSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true
    },
    firstName: {
      type: String,
      trim: true
    },
    lastName: {
      type: String,
      trim: true
    },
    nic: {
      type: String,
      trim: true,
      index: true
    },
    dob: {
      type: Date
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Gender is required']
    },
    phone: {
      type: String,
      required: [true, 'Telephone number is required'],
      trim: true,
      index: true
    },
    alternatePhone: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    occupation: {
      type: String,
      trim: true
    },
    maritalStatus: {
      type: String,
      trim: true
    },
    district: {
      type: String,
      trim: true
    },
    province: {
      type: String,
      trim: true
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
      default: 'Unknown'
    },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String
    },
    allergies: [
      {
        type: String,
        trim: true
      }
    ],
    medicalConditions: [medicalConditionSchema],
    currentMedications: [
      {
        type: String,
        trim: true
      }
    ],
    height: {
      type: String,
      trim: true
    },
    weight: {
      type: String,
      trim: true
    },
    profilePhoto: {
      type: String
    },
    status: {
      type: String,
      trim: true,
      default: 'Active'
    },
    registrationData: {
      type: mongoose.Schema.Types.Mixed
    },
    registeredDate: {
      type: Date,
      default: Date.now
    },
    registeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for Age calculation from dob
patientSchema.virtual('age').get(function () {
  if (!this.dob) return null;
  const today = new Date();
  const birthDate = new Date(this.dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

module.exports = mongoose.model('Patient', patientSchema);
