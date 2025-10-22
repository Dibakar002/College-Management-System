const Teacher = require('../models/TeacherModel');
const User = require('../models/UserModel');

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private/Admin
const getTeachers = async (req, res) => {
    const teachers = await Teacher.find({});
    res.json(teachers);
};

// @desc    Create a teacher
// @route   POST /api/teachers
// @access  Private/Admin
const createTeacher = async (req, res) => {
    res.status(501).json({ message: 'Not implemented' });
};

// @desc    Delete a teacher
// @route   DELETE /api/teachers/:id
// @access  Private/Admin
const deleteTeacher = async (req, res) => {
    const teacher = await Teacher.findById(req.params.id);

    if (teacher) {
        await User.findByIdAndDelete(teacher.user);
        await teacher.deleteOne();
        res.json({ message: 'Teacher removed' });
    } else {
        res.status(404);
        throw new Error('Teacher not found');
    }
};

module.exports = { getTeachers, createTeacher, deleteTeacher };
