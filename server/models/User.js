const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['admin', 'doctor', 'therapist', 'nurse', 'intern', 'receptionist', 'patient'],
      default: 'receptionist'
    },
    phone: {
      type: String,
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
    fullName: {
      type: String,
      trim: true
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other']
    },
    dateOfBirth: {
      type: Date
    },
    employeeId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      index: true
    },
    internId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      index: true
    },
    nic: {
      type: String,
      trim: true
    },
    alternativeNumber: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    specializationSlug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true
    },
    specialization: {
      type: String,
      trim: true
    },
    clinic: {
      type: String,
      trim: true
    },
    bio: {
      type: String,
      trim: true
    },
    experienceYears: {
      type: Number,
      min: 0
    },
    education: [
      {
        type: String,
        trim: true
      }
    ],
    languages: [
      {
        type: String,
        trim: true
      }
    ],
    consultationHours: {
      type: String,
      trim: true
    },
    consultationFee: {
      type: Number,
      min: 0
    },
    patientsPerDayLimit: {
      type: Number,
      default: 20,
      min: 0
    },
    profileImage: {
      type: String,
      trim: true
    },
    displayOrder: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      trim: true,
      default: 'Active'
    },
    registrationData: {
      type: mongoose.Schema.Types.Mixed
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Encrypt password using bcrypt before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
