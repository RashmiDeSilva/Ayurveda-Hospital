const express = require('express');
const router = express.Router();
const { createPrescription, getPatientPrescriptions, getPrescription } = require('../controllers/prescriptionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.post('/', authorize('doctor', 'admin'), createPrescription);
router.get('/patient/:patientId', getPatientPrescriptions);
router.get('/:id', getPrescription);

module.exports = router;
