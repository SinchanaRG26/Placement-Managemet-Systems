const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');
const Job = require('./models/Job');
const dotenv = require('dotenv');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_db');
    console.log('MongoDB connected');

    // Clear existing data
    await Student.deleteMany({});
    await Job.deleteMany({});

    // Create sample students
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('student123', salt);

    const students = await Student.insertMany([
      {
        name: 'John Doe',
        email: 'student@example.com',
        password: hashedPassword,
        phone: '9876543210',
        department: 'CSE',
        cgpa: 8.5,
        skills: 'Java, Python, SQL'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: hashedPassword,
        phone: '9876543211',
        department: 'ECE',
        cgpa: 9.0,
        skills: 'C++, Embedded Systems'
      },
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: hashedPassword,
        phone: '9876543212',
        department: 'CSE',
        cgpa: 8.2,
        skills: 'JavaScript, React, Node.js'
      }
    ]);

    console.log(`${students.length} students created`);

    // Create sample jobs
    const jobs = await Job.insertMany([
      {
        company: 'TechCorp',
        position: 'Software Engineer',
        type: 'Full-time',
        location: 'Bangalore',
        salary: 12.0,
        description: 'Looking for a skilled software engineer with strong problem-solving abilities.',
        requirements: 'B.Tech in CSE, Java, Python, SQL',
        deadline: '2025-12-31'
      },
      {
        company: 'InnovateLabs',
        position: 'Hardware Engineer',
        type: 'Full-time',
        location: 'Hyderabad',
        salary: 10.0,
        description: 'Seeking hardware engineers with embedded systems experience.',
        requirements: 'B.Tech in ECE, C++, Embedded Systems',
        deadline: '2025-12-15'
      }
    ]);

    console.log(`${jobs.length} jobs created`);
    console.log('✅ Seed data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();