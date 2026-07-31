const express = require('express');
const router = express.Router();

// Simple chatbot responses
function getBotResponse(message) {
  const msg = message.toLowerCase();
  
  if (msg.includes('resume') || msg.includes('cv')) {
    if (msg.includes('format') || msg.includes('layout')) {
      return `📝 Resume Formatting Tips:
• Use clear, professional fonts (Arial, Calibri, Times New Roman)
• Keep it to 1-2 pages maximum
• Use consistent spacing and margins
• Include clear section headings
• Use bullet points for readability
• Save as PDF to preserve formatting`;
    }
    // ... rest of resume responses
  }
  
  if (msg.includes('interview')) {
    return `🎯 Interview Preparation Tips:
• Research the company thoroughly
• Practice common interview questions
• Prepare your "Tell me about yourself" answer
• Review your resume and be ready to discuss it
• Prepare questions to ask the interviewer
• Dress professionally
• Arrive 10-15 minutes early`;
  }
  
  // Default response
  return `🤔 I'm here to help with placement-related questions. You can ask me about:
• Resume writing and formatting
• Interview preparation
• Technical assessments
• Job applications
• Career guidance

What would you like to know?`;
}

router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    const response = getBotResponse(message);
    res.json({ response });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;