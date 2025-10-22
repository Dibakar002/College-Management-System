const express = require('express');
const router = express.Router();
const { getAttendance, saveAttendance, getStudentAttendance } = require('../controllers/attendanceController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.route('/').get(protect, teacher, getAttendance).post(protect, teacher, saveAttendance);
router.route('/student/:userId').get(protect, getStudentAttendance);


module.exports = router;
