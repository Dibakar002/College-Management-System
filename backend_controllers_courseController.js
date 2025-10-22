const Course = require('../models/CourseModel');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private/Teacher+
const getCourses = async (req, res) => {
    const courses = await Course.find({});
    res.json(courses);
};

// @desc    Create a course
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
    const { courseId, name, credits, department } = req.body;
    const course = new Course({ courseId, name, credits, department });
    const createdCourse = await course.save();
    res.status(201).json(createdCourse);
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (course) {
        await course.deleteOne();
        res.json({ message: 'Course removed' });
    } else {
        res.status(404);
        throw new Error('Course not found');
    }
};

module.exports = { getCourses, createCourse, deleteCourse };
