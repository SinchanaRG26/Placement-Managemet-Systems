const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

// Student Registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, department, cgpa, skills } = req.body;
    
    if (!name || !email || !password || !phone || !department || !cgpa || !skills) {
      return res.status(400).json({ msg: 'All fields are required' });
    }
    
    let student = await Student.findOne({ email });
    if (student) {
      return res.status(400).json({ msg: 'Student already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    student = new Student({
      name,
      email,
      password: hashedPassword,
      phone,
      department,
      cgpa,
      skills
    });
    
    await student.save();
    
    const payload = {
      user: {
        id: student.id,
        role: 'student'
      }
    };
    
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) {
        console.error('JWT error:', err);
        return res.status(500).json({ msg: 'Error creating token' });
      }
      res.status(201).json({ token, student: { id: student.id, name, email, role: 'student' } });
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Student Login
router.post('/login/student', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' });
    }
    
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    const payload = {
      user: {
        id: student.id,
        role: 'student'
      }
    };
    
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) {
        console.error('JWT error:', err);
        return res.status(500).json({ msg: 'Error creating token' });
      }
      res.json({ 
        token, 
        student: { 
          id: student.id, 
          name: student.name, 
          email: student.email,
          department: student.department,
          phone: student.phone,
          cgpa: student.cgpa,
          skills: student.skills,
          role: 'student' 
        } 
      });
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Admin Login - FIXED
router.post('/login/admin', (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Admin login attempt:', email);
    
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' });
    }
    
    if (email === 'admin@system.com' && password === 'admin123') {
      const payload = {
        user: {
          id: 'admin',
          role: 'admin'  // Make sure this is 'admin' not 'adminUser' or something else
        }
      };
      
      console.log('Admin payload:', payload);
      
      jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
        if (err) {
          console.error('JWT error:', err);
          return res.status(500).json({ msg: 'Error creating token' });
        }
        console.log('Admin login successful, token generated');
        res.json({ 
          token, 
          admin: { 
            id: 'admin', 
            name: 'Admin User', 
            email, 
            role: 'admin' 
          } 
        });
      });
    } else {
      console.log('Admin login failed - Invalid credentials');
      res.status(400).json({ msg: 'Invalid admin credentials' });
    }
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;