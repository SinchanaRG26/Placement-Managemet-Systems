const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Job = require('../models/Job');

// Get all jobs (Public)
router.get('/', async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = {};
    
    if (type) query.type = type;
    
    let jobs = await Job.find(query).sort({ postedDate: -1 });
    
    if (search) {
      jobs = jobs.filter(job => 
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.position.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json(jobs);
  } catch (err) {
    console.error('Error fetching jobs:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Create job (Admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const { company, position, type, location, salary, description, requirements, deadline } = req.body;
    
    // Validate required fields
    if (!company || !position || !type || !location || !salary || !description || !requirements) {
      return res.status(400).json({ msg: 'All fields are required' });
    }
    
    const job = new Job({
      company,
      position,
      type,
      location,
      salary,
      description,
      requirements,
      deadline: deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Default 30 days
    });
    
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    console.error('Error creating job:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

// Delete job (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    await Job.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Job deleted successfully' });
  } catch (err) {
    console.error('Error deleting job:', err.message);
    res.status(500).json({ msg: 'Server error: ' + err.message });
  }
});

module.exports = router;