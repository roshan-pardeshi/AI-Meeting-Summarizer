import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UploadCloud, AudioLines, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const UploadMeeting = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stepMessage, setStepMessage] = useState('');
  const fileInputRef = useRef(null);

  // Cycle through loading steps to keep the user engaged
  const startLoadingAnimation = () => {
    const messages = [
      'Uploading audio securely to Cloudinary storage...',
      'Converting audio to text using OpenAI Whisper model...',
      'Analyzing transcript and producing meeting summaries...',
      'Generating key discussion points and action items...',
      'Saving records securely in MySQL database...',
      'Almost done, completing final validations...'
    ];
    let currentIndex = 0;
    setStepMessage(messages[0]);

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % messages.length;
      setStepMessage(messages[currentIndex]);
    }, 6000);

    return interval;
  };

  // Drag and drop event handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  // Validate file extensions and size
  const validateAndSetFile = (selectedFile) => {
    const allowedExtensions = ['mp3', 'wav', 'm4a', 'mpeg'];
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    
    if (!allowedExtensions.includes(ext)) {
      return toast.error('Invalid file type. Please upload MP3, WAV, or M4A.');
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      return toast.error('File size exceeds 25MB limit. Please upload a smaller file.');
    }

    setFile(selectedFile);
  };

  // Handle meeting upload submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      return toast.error('Please select an audio file to upload.');
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('audio', file);

    setUploading(true);
    const progressInterval = startLoadingAnimation();

    try {
      const res = await api.post('/meetings/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      clearInterval(progressInterval);
      toast.success('Meeting successfully processed!');
      navigate(`/meetings/${res.data.data.id}`);
    } catch (err) {
      clearInterval(progressInterval);
      toast.error(err.response?.data?.message || 'Failed to process and summarize meeting.');
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Upload Meeting</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload a recording of your meeting to transcribe and summarize</p>
      </div>

      {uploading ? (
        /* Processing Loader view */
        <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-12 rounded-3xl text-center space-y-8 shadow-sm">
          <div className="relative flex items-center justify-center w-24 h-24 mx-auto">
            <div className="absolute inset-0 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
            <AudioLines className="w-8 h-8 text-primary-500 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Analyzing Meeting Audio</h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 animate-pulse">{stepMessage}</p>
          </div>
          <div className="max-w-xs mx-auto bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary-500 h-full animate-progress" style={{ width: '80%' }}></div>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            Note: Processing may take 1-2 minutes for larger files. Please do not close or reload this page.
          </p>
        </div>
      ) : (
        /* Normal Form upload view */
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
          
          {/* Meeting Title Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Meeting Title <span className="text-xs text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Weekly Standup / Design Sync"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
            />
          </div>

          {/* Drag & Drop Area */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Audio Recording</label>
            
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className={`
                border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3
                ${dragActive 
                  ? 'border-primary-500 bg-primary-500/5' 
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-primary-400 hover:bg-slate-100/40 dark:hover:bg-slate-800/80'}
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.m4a"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <>
                  <div className="p-4 bg-primary-100 dark:bg-primary-950/40 text-primary-500 rounded-2xl">
                    <FileText className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-700 dark:text-white line-clamp-1 max-w-sm">{file.name}</p>
                    <p className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold mt-1">
                    <CheckCircle2 className="w-4 h-4" /> Ready to upload
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 bg-slate-100 dark:bg-slate-700/50 text-slate-400 rounded-2xl">
                    <UploadCloud className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-700 dark:text-white">Click or drag audio file here</p>
                    <p className="text-xs text-slate-400">Supports MP3, WAV, M4A (Max size 25MB)</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Validation Notice */}
          <div className="flex items-start gap-2.5 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl text-xs text-slate-500 dark:text-slate-400">
            <AlertCircle className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              We process your audio data securely. High-quality transcripts are produced instantly, followed by bulleted takeaways and tasks extracted by our deep AI engines.
            </p>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={!file}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed font-bold text-white rounded-xl shadow-lg active:scale-[0.98] transition-all duration-200 text-sm"
          >
            Start Analyzing Meeting
          </button>
        </form>
      )}

    </div>
  );
};

export default UploadMeeting;
