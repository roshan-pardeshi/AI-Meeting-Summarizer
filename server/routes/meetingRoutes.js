const express = require('express');
const router = express.Router();
const { uploadMeeting, getMeetings, getMeetingById, deleteMeeting } = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes here are protected
router.use(protect);

// Upload endpoint accepts a single file with field name 'audio'
router.post('/upload', upload.single('audio'), uploadMeeting);

// Retrieve all meetings for user
router.get('/', getMeetings);

// Retrieve individual meeting details
router.get('/:id', getMeetingById);

// Delete meeting
router.delete('/:id', deleteMeeting);

module.exports = router;
