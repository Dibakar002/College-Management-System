const Attendance = require('../models/AttendanceModel');
const Student = require('../models/StudentModel');
const Course = require('../models/CourseModel');

// @desc    Get all attendance records
// @route   GET /api/attendance
// @access  Private/Teacher+
const getAttendance = async (req, res) => {
    const attendanceRecords = await Attendance.find({})
        .populate('student', 'name rollNo')
        .populate('course', 'name courseId');
    res.json(attendanceRecords);
};

// @desc    Get attendance for a specific student
// @route   GET /api/attendance/student/:userId
// @access  Private
const getStudentAttendance = async (req, res) => {
    const studentProfile = await Student.findOne({ user: req.params.userId });
    if (!studentProfile) {
        return res.status(404).json({ message: 'Student profile not found' });
    }

    const attendanceRecords = await Attendance.find({ student: studentProfile._id })
    res.json(attendanceRecords);
};

// @desc    Save attendance records
// @route   POST /api/attendance
// @access  Private/Teacher+
const saveAttendance = async (req, res) => {
    const { records } = req.body; // Expecting an array of records

    if (!records || !Array.isArray(records)) {
        return res.status(400).json({ message: 'Invalid data format' });
    }

    const operations = records.map(record => {
        const { studentId, courseId, date, present } = record;
        return {
            updateOne: {
                filter: { student: studentId, course: courseId, date },
                update: { $set: { student: studentId, course: courseId, date, present } },
                upsert: true
            }
        };
    });

    try {
        await Attendance.bulkWrite(operations);
        res.status(201).json({ message: 'Attendance saved successfully' });
    } catch (error) {
        console.error('Bulk write error:', error);
        res.status(500).json({ message: 'Error saving attendance' });
    }
};

module.exports = { getAttendance, getStudentAttendance, saveAttendance };
