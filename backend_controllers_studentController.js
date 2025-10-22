const Student = require('../models/StudentModel');

// @desc    Get all students
// @route   GET /api/students
// @access  Private/Teacher+
const getStudents = async (req, res) => {
    const students = await Student.find({});
    res.json(students);
};

// @desc    Create a student
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
    // This is a placeholder. A full implementation would require creating a User first.
    res.status(501).json({ message: 'Not implemented' });
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
    const student = await Student.findById(req.params.id);

    if (student) {
        // Also delete the associated User
        await User.findByIdAndDelete(student.user);
        await student.deleteOne();
        res.json({ message: 'Student removed' });
    } else {
        res.status(404);
        throw new Error('Student not found');
    }
};

module.exports = { getStudents, createStudent, deleteStudent };
