const express = require('express');
const router = express.Router();
const { uploadScanReport, getPatientScanReports, deleteScanReport } = require('../controllers/scanReportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/', authorize('doctor', 'admin'), upload.single('file'), uploadScanReport);
router.get('/patient/:patientId', getPatientScanReports);
router.delete('/:id', authorize('doctor', 'admin'), deleteScanReport);

module.exports = router;
