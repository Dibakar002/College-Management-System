const express = require('express');
const router = express.Router();
const { getStudents, createStudent, deleteStudent } = require('../controllers/studentController');
const { protect, admin, teacher } = require('../middleware/authMiddleware');

router.route('/').get(protect, teacher, getStudents).post(protect, admin, createStudent);
router.route('/:id').delete(protect, admin, deleteStudent);

module.exports = router;
