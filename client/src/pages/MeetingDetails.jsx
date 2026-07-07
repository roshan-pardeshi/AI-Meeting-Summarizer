import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';
import { 
  ArrowLeft, 
  Calendar, 
  Download, 
  FileText, 
  Activity, 
  ListTodo, 
  HelpCircle, 
  BookOpen, 
  Play 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

const MeetingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary'); // 'summary', 'transcript', 'actions'

  useEffect(() => {
    const fetchMeetingDetails = async () => {
      try {
        const res = await api.get(`/meetings/${id}`);
        setMeeting(res.data.data);
      } catch (err) {
        toast.error('Failed to load meeting details.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchMeetingDetails();
  }, [id, navigate]);

  // Generate PDF summary report using jsPDF
  const exportPDF = () => {
    if (!meeting) return;

    try {
      const doc = new jsPDF();
      let yOffset = 20;

      // Header Brand
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(139, 92, 246); // Primary Violet Color
      doc.text('Briefly AI Report', 20, yOffset);
      yOffset += 12;

      // Title
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59); // Slate-800
      doc.text(meeting.title, 20, yOffset);
      yOffset += 8;

      // Date
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); // Slate-400
      doc.text(`Created on: ${new Date(meeting.created_at).toLocaleString()}`, 20, yOffset);
      yOffset += 15;

      // Horizontal Rule
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.line(20, yOffset, 190, yOffset);
      yOffset += 12;

      // Summary Section
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      doc.text('Meeting Summary', 20, yOffset);
      yOffset += 6;

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105); // Slate-600
      const summaryText = doc.splitTextToSize(meeting.summary || 'No summary available.', 170);
      doc.text(summaryText, 20, yOffset);
      yOffset += summaryText.length * 5 + 10;

      // Key Points Section
      if (meeting.keyPoints && meeting.keyPoints.length > 0) {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(30, 41, 59);
        doc.text('Key Highlights', 20, yOffset);
        yOffset += 6;

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        meeting.keyPoints.forEach((point) => {
          const splitPoint = doc.splitTextToSize(`•  ${point}`, 170);
          doc.text(splitPoint, 20, yOffset);
          yOffset += splitPoint.length * 5;
        });
        yOffset += 10;
      }

      // Action Items Section
      if (meeting.actionItems && meeting.actionItems.length > 0) {
        // Handle new page if offset is too low
        if (yOffset > 240) {
          doc.addPage();
          yOffset = 20;
        }

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(30, 41, 59);
        doc.text('Action Items & Tasks', 20, yOffset);
        yOffset += 6;

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        meeting.actionItems.forEach((item) => {
          const splitItem = doc.splitTextToSize(`[ ]  ${item}`, 170);
          doc.text(splitItem, 20, yOffset);
          yOffset += splitItem.length * 5;
        });
        yOffset += 10;
      }

      // Important Decisions Section
      if (meeting.importantDecisions && meeting.importantDecisions.length > 0) {
        if (yOffset > 240) {
          doc.addPage();
          yOffset = 20;
        }

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(30, 41, 59);
        doc.text('Important Decisions', 20, yOffset);
        yOffset += 6;

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        meeting.importantDecisions.forEach((decision) => {
          const splitDecision = doc.splitTextToSize(`✔  ${decision}`, 170);
          doc.text(splitDecision, 20, yOffset);
          yOffset += splitDecision.length * 5;
        });
      }

      // Save PDF File
      doc.save(`briefly-ai-${meeting.id}.pdf`);
      toast.success('PDF report exported successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export PDF.');
    }
  };

  if (loading) {
    return <Loader message="Fetching summaries and transcripts..." fullScreen={false} />;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Navigation and Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link 
          to="/dashboard"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <button
          onClick={exportPDF}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-semibold text-sm rounded-xl shadow transition-all duration-200"
        >
          <Download className="w-4 h-4" />
          Export PDF Report
        </button>
      </div>

      {/* Main Metadata and Audio Player */}
      <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
            <Calendar className="w-4 h-4 text-primary-500" />
            {new Date(meeting.created_at).toLocaleString()}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white leading-tight">
            {meeting.title}
          </h1>
        </div>

        {/* Custom Audio player wrapper */}
        {meeting.audio_url && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-3 bg-primary-100 dark:bg-primary-950/40 text-primary-500 rounded-xl flex-shrink-0">
                <Play className="w-5 h-5 fill-current" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">Audio Record playback</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">Play or pause the conversation recording</p>
              </div>
            </div>
            <audio 
              src={meeting.audio_url} 
              controls 
              className="flex-1 w-full dark:invert-[0.85] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Tab Navigation buttons */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'summary', label: 'AI Summaries', icon: FileText },
          { id: 'transcript', label: 'Conversational Transcript', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-6 py-4 border-b-2 font-bold text-sm transition-all duration-200
                ${activeTab === tab.id 
                  ? 'border-primary-600 text-primary-600 dark:text-primary-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}
              `}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Body content */}
      <div className="grid grid-cols-1 gap-8 animate-fadeIn">
        {activeTab === 'summary' ? (
          /* SUMMARY TAB: Renders Paragraph and structured Points */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Block: Summary Paragraph + key Highlights */}
            <div className="lg:col-span-2 space-y-8">
              {/* Executive Summary */}
              <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary-500" />
                  Executive Summary
                </h3>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {meeting.summary || 'Summary paragraph could not be generated.'}
                </p>
              </div>

              {/* Bullet Highlights */}
              <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-500" />
                  Key Discussion Highlights
                </h3>
                {meeting.keyPoints?.length === 0 ? (
                  <p className="text-xs text-slate-400">No core highlights identified.</p>
                ) : (
                  <ul className="space-y-3.5">
                    {meeting.keyPoints?.map((pt, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                        <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2 flex-shrink-0"></span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Right Block: Action Items + Key decisions */}
            <div className="space-y-8">
              {/* Action items card */}
              <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <ListTodo className="w-5 h-5 text-emerald-500" />
                  Action Tasks
                </h3>
                {meeting.actionItems?.length === 0 ? (
                  <p className="text-xs text-slate-450 dark:text-slate-500 font-normal">No tasks detected.</p>
                ) : (
                  <ul className="space-y-3.5">
                    {meeting.actionItems?.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-normal">
                        <input type="checkbox" className="mt-1 accent-emerald-500" defaultChecked={false} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Decisions card */}
              <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500" />
                  Decisions Made
                </h3>
                {meeting.importantDecisions?.length === 0 ? (
                  <p className="text-xs text-slate-450 dark:text-slate-500 font-normal">No decisions mapped.</p>
                ) : (
                  <ul className="space-y-3">
                    {meeting.importantDecisions?.map((dec, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-normal">
                        <span className="text-amber-500">✔</span>
                        <span>{dec}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

          </div>
        ) : (
          /* TRANSCRIPT TAB: Full raw conversation string */
          <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Conversational Transcript</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Complete raw transcription generated by Whisper-1 API</p>
            <div className="h-6 w-full border-t border-slate-100 dark:border-slate-800"></div>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal whitespace-pre-wrap">
              {meeting.transcript || 'No transcription transcript found.'}
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default MeetingDetails;
