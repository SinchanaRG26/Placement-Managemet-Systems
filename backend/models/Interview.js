const mongoose = require('mongoose');

const InterviewSchema = new mongoose.Schema({
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  round: {
    type: String,
    enum: ['Technical Round 1', 'Technical Round 2', 'HR Round', 'Final Round'],
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled'
  }
});

module.exports = mongoose.model('Interview', InterviewSchema);