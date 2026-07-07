const fs = require('fs');
const Meeting = require('../models/Meeting');
const { uploadAudio } = require('../services/cloudinaryService');
const { transcribeAudio, generateSummary } = require('../services/openaiService');

/**
 * Helper to safely delete a file if it exists
 * @param {string} filePath - Path to local file
 */
const safeUnlink = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error(`Failed to delete local temp file ${filePath}:`, err.message);
    }
  }
};

/**
 * @desc    Upload audio file, transcribe, summarize, and save
 * @route   POST /api/meetings/upload
 * @access  Private
 */
const uploadMeeting = async (req, res) => {
  let localFilePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an audio file.' });
    }

    localFilePath = req.file.path;
    const { title } = req.body;
    const finalTitle = title || `Meeting - ${new Date().toLocaleString()}`;

    console.log(`[Meeting Controller] Starting processing for "${finalTitle}"`);

    // 1. Upload to Cloudinary
    console.log('[Meeting Controller] Uploading audio to Cloudinary...');
    const cloudinaryResult = await uploadAudio(localFilePath);
    const audioUrl = cloudinaryResult.secure_url;
    console.log(`[Meeting Controller] Cloudinary upload successful. URL: ${audioUrl}`);

    // 2. Transcribe via Whisper API (using local file path since Whisper requires read stream)
    console.log('[Meeting Controller] Transcribing audio with OpenAI Whisper...');
    const transcript = await transcribeAudio(localFilePath);
    console.log('[Meeting Controller] Whisper transcription complete.');

    // 3. Generate Summary, Key Points, Action Items, Decisions with GPT-4o-mini
    console.log('[Meeting Controller] Generating summary with GPT-4o-mini...');
    const aiAnalysis = await generateSummary(transcript);
    console.log('[Meeting Controller] AI analysis complete.');

    // 4. Save to Database
    const meeting = await Meeting.create({
      user_id: req.user.id,
      title: finalTitle,
      audio_url: audioUrl,
      transcript: transcript,
      summary: aiAnalysis.summary || '',
      key_points: JSON.stringify(aiAnalysis.keyPoints || []),
      action_items: JSON.stringify(aiAnalysis.actionItems || []),
      important_decisions: JSON.stringify(aiAnalysis.importantDecisions || [])
    });

    // 5. Clean up local temp file
    safeUnlink(localFilePath);

    res.status(201).json({
      success: true,
      message: 'Meeting processed and summarized successfully!',
      data: meeting
    });

  } catch (error) {
    console.error('Error during meeting upload & summary process:', error);
    
    // Clean up local temp file if an error occurred
    if (localFilePath) {
      safeUnlink(localFilePath);
    }

    res.status(500).json({
      success: false,
      message: 'Failed to process meeting audio and generate AI summary.',
      error: error.message
    });
  }
};

/**
 * @desc    Get all meetings for the authenticated user
 * @route   GET /api/meetings
 * @access  Private
 */
const getMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      attributes: ['id', 'title', 'audio_url', 'created_at', 'summary'] // Send simple info for dashboard list
    });

    res.json({
      success: true,
      data: meetings
    });
  } catch (error) {
    console.error('Error fetching meetings:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve meetings.' });
  }
};

/**
 * @desc    Get meeting details by ID
 * @route   GET /api/meetings/:id
 * @access  Private
 */
const getMeetingById = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id
      }
    });

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found or unauthorized.' });
    }

    // Parse the JSON columns
    let keyPoints = [];
    let actionItems = [];
    let importantDecisions = [];

    try {
      keyPoints = JSON.parse(meeting.key_points || '[]');
      actionItems = JSON.parse(meeting.action_items || '[]');
      importantDecisions = JSON.parse(meeting.important_decisions || '[]');
    } catch (parseErr) {
      console.warn('Failed to parse columns:', parseErr.message);
    }

    res.json({
      success: true,
      data: {
        id: meeting.id,
        user_id: meeting.user_id,
        title: meeting.title,
        audio_url: meeting.audio_url,
        transcript: meeting.transcript,
        summary: meeting.summary,
        keyPoints,
        actionItems,
        importantDecisions,
        created_at: meeting.created_at
      }
    });
  } catch (error) {
    console.error('Error fetching meeting details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve meeting details.' });
  }
};

/**
 * @desc    Delete meeting history
 * @route   DELETE /api/meetings/:id
 * @access  Private
 */
const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id
      }
    });

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found or unauthorized.' });
    }

    // Delete meeting from MySQL
    await meeting.destroy();

    res.json({
      success: true,
      message: 'Meeting deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting meeting:', error);
    res.status(500).json({ success: false, message: 'Failed to delete meeting.' });
  }
};

module.exports = {
  uploadMeeting,
  getMeetings,
  getMeetingById,
  deleteMeeting
};
