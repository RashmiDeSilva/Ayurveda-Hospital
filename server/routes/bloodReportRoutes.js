const express = require('express');
const router = express.Router();
const { uploadBloodReport, getPatientBloodReports, deleteBloodReport } = require('../controllers/bloodReportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/', authorize('doctor', 'admin'), upload.single('file'), uploadBloodReport);
router.get('/patient/:patientId', getPatientBloodReports);
router.delete('/:id', authorize('doctor', 'admin'), deleteBloodReport);

module.exports = router;
