const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');
const Student = require('../models/StudentModel');
const Teacher = require('../models/TeacherModel');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, username, password, role } = req.body;

  if (!name || !username || !password || !role) {
    res.status(400);
    throw new Error('Please add all fields');
  }

  const userExists = await User.findOne({ username });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name,
    username,
    password,
    role,
    department: 'Unassigned', // Default value
  });

  if (user) {
    // If student or teacher, create a corresponding profile
    if (role === 'Student') {
        await Student.create({
            user: user._id,
            name,
            rollNo: `NEW-${Math.floor(100 + Math.random() * 900)}`,
            department: 'Unassigned',
            year: 1,
            contact: `${username}@example.com`
        });
    } else if (role === 'Teacher') {
        await Teacher.create({
            user: user._id,
            name,
            teacherId: `T-NEW-${Math.floor(10 + Math.random() * 90)}`,
            department: 'Unassigned',
            contact: `${username}@example.com`,
            subjects: []
        });
    }

    res.status(201).json({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (user && (await user.matchPassword(password))) {
    res.json({
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        department: user.department,
      },
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid credentials');
  }
};


module.exports = {
  registerUser,
  loginUser,
};
