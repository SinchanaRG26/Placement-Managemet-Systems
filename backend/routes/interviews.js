const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Application = require('../models/Application');

// Create interview (Admin only)
router.post('/', auth, async (req, res) => {
  try {
    console.log('Create interview - User:', req.user);
    console.log('Create interview - Body:', req.body);
    
    if (!req.user) {
      return res.status(401).json({ msg: 'User not authenticated' });
    }
    
    if (req.user.role !== 'admin') {
      console.log('Access denied - User is not admin');
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const { applicationId, date, time, location, round } = req.body;
    
    if (!applicationId || !date || !time || !location || !round) {
      return res.status(400).json({ msg: 'All fields are required' });
    }
    
    // Find application
    let application = null;
    
    // Try to find by ObjectId
    if (mongoose.Types.ObjectId.isValid(applicationId)) {
      application = await Application.findById(applicationId);
    }
    
    // If not found, try to find by string
    if (!application) {
      application = await Application.findOne({ _id: applicationId });
    }
    
    if (!application) {
      console.log('Application not found:', applicationId);
      return res.status(404).json({ msg: 'Application not found' });
    }
    
    console.log('Application found:', application);
    
    const interview = new Interview({
      applicationId: application._id,
      date: new Date(date),
      time,
      location,
      round,
      status: 'scheduled'
    });
    
    await interview.save();
    console.log('Interview created:', interview);
    
    application.status = 'scheduled';
    await application.save();
    
    res.status(201).json(interview);
  } catch (err) {
    console.error('Error creating interview:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Get all interviews (Admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const interviews = await Interview.find().sort({ date: -1 });
    res.json(interviews);
  } catch (err) {
    console.error('Error fetching interviews:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Get student's interviews (Student only)
router.get('/my', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Access denied. Student only.' });
    }
    
    const applications = await Application.find({ studentId: req.user.id });
    const appIds = applications.map(app => app._id);
    
    const interviews = await Interview.find({ 
      applicationId: { $in: appIds } 
    }).sort({ date: -1 });
    
    res.json(interviews);
  } catch (err) {
    console.error('Error fetching student interviews:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Delete interview (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }
    
    await Interview.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Interview deleted successfully' });
  } catch (err) {
    console.error('Error deleting interview:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;