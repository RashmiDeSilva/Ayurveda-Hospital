const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  updateAppointment,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.route('/').get(getAppointments).post(createAppointment);
router.route('/:id').put(updateAppointment);
router.patch('/:id/status', updateAppointmentStatus);

module.exports = router;
