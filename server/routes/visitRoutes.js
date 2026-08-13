const express = require('express');
const router = express.Router();
const { createVisit, getPatientVisits, getVisit } = require('../controllers/visitController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.post('/', authorize('doctor', 'admin'), createVisit);
router.get('/patient/:patientId', getPatientVisits);
router.get('/:id', authorize('doctor', 'admin'), getVisit);

module.exports = router;
