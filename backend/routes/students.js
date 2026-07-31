const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Student = require('../models/Student');

// Get all students (Admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    const students = await Student.find().select('-password').sort({ name: 1 });
    res.json(students);
  } catch (err) {
    console.error('Error fetching students:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Get student profile (Student only)
router.get('/profile', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Access denied. Student only.' });
    }
    const student = await Student.findById(req.user.id).select('-password');
    if (!student) {
      return res.status(404).json({ msg: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    console.error('Error fetching profile:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Update student profile
router.put('/profile', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Access denied. Student only.' });
    }
    
    const { phone, cgpa, skills } = req.body;
    const student = await Student.findById(req.user.id);
    
    if (!student) {
      return res.status(404).json({ msg: 'Student not found' });
    }
    
    if (phone) student.phone = phone;
    if (cgpa) student.cgpa = cgpa;
    if (skills) student.skills = skills;
    
    await student.save();
    res.json(student);
  } catch (err) {
    console.error('Error updating profile:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Search students (Admin only)
router.get('/search', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const { search, department } = req.query;
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (department) {
      query.department = department;
    }
    
    const students = await Student.find(query).select('-password').sort({ name: 1 });
    res.json(students);
  } catch (err) {
    console.error('Error searching students:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;