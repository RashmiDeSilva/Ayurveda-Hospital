const express = require('express');
const router = express.Router();
const {
  getPublicDoctors,
  getPublicSpecialists,
  getPublicSpecialistById,
  getRegistrationIds,
  publicChannelDoctor,
  publicRegister
} = require('../controllers/publicController');

const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/doctors', getPublicDoctors);
router.get('/specialists', getPublicSpecialists);
router.get('/specialists/:id', getPublicSpecialistById);
router.get('/registration/ids', getRegistrationIds);
router.post('/channel', protect, authorize('patient'), publicChannelDoctor);
router.post('/register', publicRegister);

module.exports = router;
