const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Application = require('../models/Application');
const Student = require('../models/Student');

// Create application (Student only)
router.post('/', auth, async (req, res) => {
  try {
    console.log('Create application - User:', req.user);
    
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Access denied. Student only.' });
    }
    
    const { company, position, ctc, info } = req.body;
    
    if (!company || !position || !ctc) {
      return res.status(400).json({ msg: 'Company, position and CTC are required' });
    }
    
    const application = new Application({
      studentId: req.user.id,
      company,
      position,
      ctc,
      info: info || '',
      status: 'pending'
    });
    
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    console.error('Error creating application:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Get student's applications (Student only)
router.get('/my', auth, async (req, res) => {
  try {
    console.log('Get my applications - User:', req.user);
    
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ msg: 'Access denied. Student only.' });
    }
    const applications = await Application.find({ studentId: req.user.id }).sort({ date: -1 });
    res.json(applications);
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Get all applications (Admin only)
router.get('/', auth, async (req, res) => {
  try {
    console.log('Get all applications - User:', req.user);
    console.log('Get all applications - User role:', req.user?.role);
    
    // Check if user exists and is admin
    if (!req.user) {
      return res.status(401).json({ msg: 'User not authenticated' });
    }
    
    if (req.user.role !== 'admin') {
      console.log('Access denied - User is not admin, role is:', req.user.role);
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const { status, search } = req.query;
    let query = {};
    
    if (status) query.status = status;
    
    let applications = await Application.find(query).sort({ date: -1 });
    
    // If search is provided, filter by student name or company
    if (search) {
      const students = await Student.find({
        name: { $regex: search, $options: 'i' }
      }).select('_id');
      
      const studentIds = students.map(s => s._id);
      
      applications = applications.filter(app => 
        studentIds.some(id => id.toString() === app.studentId.toString()) || 
        app.company.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json(applications);
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Update application status (Admin only)
router.put('/:id/status', auth, async (req, res) => {
  try {
    console.log('Update application status - User:', req.user);
    console.log('Update application status - Body:', req.body);
    
    if (!req.user) {
      return res.status(401).json({ msg: 'User not authenticated' });
    }
    
    if (req.user.role !== 'admin') {
      console.log('Access denied - User is not admin');
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const { status } = req.body;
    const validStatuses = ['pending', 'scheduled', 'selected', 'rejected'];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }
    
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ msg: 'Application not found' });
    }
    
    application.status = status;
    await application.save();
    console.log('Application updated:', application);
    res.json(application);
  } catch (err) {
    console.error('Error updating application status:', err);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;