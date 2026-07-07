const OpenAI = require('openai');
const fs = require('fs');
require('dotenv').config();

/**
 * Get active API Key from environment
 */
const getApiKey = () => {
  return process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
};

/**
 * Checks if the API key belongs to Google Gemini (typically starts with 'AIzaSy')
 * @param {string} key 
 * @returns {boolean}
 */
const isGeminiKey = (key) => {
  return typeof key === 'string' && key.startsWith('AIzaSy');
};

// Lazy initialization of OpenAI instance to prevent start-up exceptions with Google keys
let openaiInstance = null;
const getOpenAIInstance = () => {
  if (!openaiInstance) {
    openaiInstance = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openaiInstance;
};

/**
 * Gets appropriate MIME type for local audio file extensions
 * @param {string} filePath 
 * @returns {string}
 */
const getMimeType = (filePath) => {
  const ext = filePath.split('.').pop().toLowerCase();
  if (ext === 'mp3') return 'audio/mp3';
  if (ext === 'wav') return 'audio/wav';
  if (ext === 'm4a') return 'audio/m4a';
  if (ext === 'webm') return 'audio/webm';
  if (ext === 'ogg') return 'audio/ogg';
  return 'audio/mpeg';
};

/**
 * Transcribe an audio file using OpenAI Whisper API or Gemini Multimodal API
 * @param {string} filePath - Path to the local audio file
 * @returns {Promise<string>} The transcribed text
 */
const transcribeAudio = async (filePath) => {
  if (process.env.MOCK_MODE === 'true') {
    console.log('[AI Service] MOCK_MODE is enabled. Returning mock transcription.');
    await new Promise(resolve => setTimeout(resolve, 2000));
    return "Welcome everyone to our weekly design sync meeting. Today, we are reviewing the user interface mockups for the new Briefly AI dashboard. John has updated the HSL-tailored slate color palette, integrated high-end glassmorphism elements, and embedded custom single sign-on flows. Sarah suggested that we should optimize local temp files and clean them up automatically after transcribing to save space, which everyone agreed on. Finally, we decided that the product launch date will be set to June 1st. Let's make sure the PDF export logic is finalized by Wednesday.";
  }

  const apiKey = getApiKey();
  if (isGeminiKey(apiKey)) {
    console.log('[Gemini Service] Using Google Gemini API for speech-to-text...');
    try {
      const audioBuffer = fs.readFileSync(filePath);
      const base64Audio = audioBuffer.toString('base64');
      const mimeType = getMimeType(filePath);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: "Please transcribe this audio file word-for-word exactly. Do not include any summary or commentary, just output the literal transcript." },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Audio
                }
              }
            ]
          }]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Gemini API Error');
      }

      const transcript = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return transcript.trim();
    } catch (error) {
      console.error('Error during Gemini transcription:', error);
      throw new Error(`Gemini speech-to-text failed: ${error.message}`);
    }
  }

  // Fallback to OpenAI Whisper
  console.log('[OpenAI Service] Using OpenAI Whisper API for speech-to-text...');
  try {
    const fileStream = fs.createReadStream(filePath);
    const openai = getOpenAIInstance();
    const response = await openai.audio.transcriptions.create({
      file: fileStream,
      model: 'whisper-1',
    });
    return response.text;
  } catch (error) {
    console.error('Error during Whisper transcription:', error);
    throw new Error(`Speech-to-text failed: ${error.message}`);
  }
};

/**
 * Generate meeting summary, key points, action items, and decisions using GPT-4o-mini or Gemini
 * @param {string} transcript - The transcribed text of the meeting
 * @returns {Promise<object>} Structured AI analysis containing summary, keyPoints, actionItems, importantDecisions
 */
const generateSummary = async (transcript) => {
  if (process.env.MOCK_MODE === 'true') {
    console.log('[AI Service] MOCK_MODE is enabled. Returning mock summary analysis.');
    await new Promise(resolve => setTimeout(resolve, 2000));
    return {
      summary: "In this weekly design sync, the team reviewed the new Briefly AI dashboard mockups featuring glassmorphism and custom SSO flows. Feedback was highly positive regarding the HSL-tailored color palette. The team aligned on disk space cleanup optimizations and finalized the official product launch date.",
      keyPoints: [
        "Reviewed updated dashboard designs showcasing rich visual glassmorphism.",
        "Approved disk space optimizations to automatically purge temporary server audio uploads.",
        "Confirmed June 1st as the official launch target date."
      ],
      actionItems: [
        "Finalize and test the PDF exporting features - John (Due Wednesday)",
        "Deploy the automated temporary file cleanup service - Sarah (Due Friday)"
      ],
      importantDecisions: [
        "Product launch date is officially scheduled for June 1st.",
        "Adopted Tailwind CSS and custom HSL Slate color configurations as the application design standard."
      ]
    };
  }

  const apiKey = getApiKey();
  const systemPrompt = `
    You are an expert executive assistant. Analyze the following meeting transcript.
    Extract a comprehensive meeting analysis in JSON format.
    The output must strictly be a valid JSON object matching the following structure:
    {
      "summary": "A concise paragraph summarizing the meeting's core discussions and purpose.",
      "keyPoints": ["Point 1", "Point 2", ...],
      "actionItems": ["Action 1 (assigned to Person A)", "Action 2 (assigned to Person B)", ...],
      "importantDecisions": ["Decision 1", "Decision 2", ...]
    }
    Do not include any extra text, markdown formatting (like \`\`\`json ... \`\`\`), or preambles. Output ONLY the raw JSON string.
  `;

  if (isGeminiKey(apiKey)) {
    console.log('[Gemini Service] Using Google Gemini API for summarization...');
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: systemPrompt },
              { text: `Meeting Transcript:\n\n${transcript}` }
            ]
          }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Gemini API Error');
      }

      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return JSON.parse(content);
    } catch (error) {
      console.error('Error generating summary with Gemini:', error);
      return {
        summary: 'Failed to generate summary due to an error in the Gemini AI service.',
        keyPoints: ['Transcription completed successfully, but summary generation failed.'],
        actionItems: [],
        importantDecisions: []
      };
    }
  }

  // Fallback to OpenAI GPT-4o-mini
  console.log('[OpenAI Service] Using OpenAI GPT-4o-mini API for summarization...');
  try {
    const userPrompt = `Meeting Transcript:\n\n${transcript}`;
    const openai = getOpenAIInstance();
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error generating summary with GPT-4o-mini:', error);
    return {
      summary: 'Failed to generate summary due to an error in the OpenAI service.',
      keyPoints: ['Transcription completed successfully, but summary generation failed.'],
      actionItems: [],
      importantDecisions: []
    };
  }
};

module.exports = {
  transcribeAudio,
  generateSummary
};
