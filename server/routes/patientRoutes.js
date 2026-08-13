const express = require('express');
const router = express.Router();
const {
  registerPatient,
  getPatients,
  searchPatients,
  getPatient,
  getFullPatientProfile,
  updatePatient,
  updatePatientMedical,
  addMedicalCondition,
  updateMyPatientProfile,
  getMyPatientProfile
} = require('../controllers/patientController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.get('/me', authorize('patient'), getMyPatientProfile);
router.patch('/me', authorize('patient'), updateMyPatientProfile);

router.get('/search', searchPatients);
router.route('/').get(getPatients).post(authorize('receptionist', 'admin'), registerPatient);
router.route('/:id').get(getPatient).put(authorize('receptionist', 'admin'), updatePatient);
router.get('/:id/full', authorize('doctor', 'therapist', 'nurse', 'intern', 'admin'), getFullPatientProfile);
router.patch('/:id/medical', authorize('doctor', 'therapist', 'nurse', 'intern', 'admin'), updatePatientMedical);
router.post('/:id/medical-history', authorize('doctor', 'therapist', 'nurse', 'intern', 'admin'), addMedicalCondition);

module.exports = router;
