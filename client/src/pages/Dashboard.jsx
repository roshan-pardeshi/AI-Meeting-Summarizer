import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';
import { 
  Plus, 
  Search, 
  Calendar, 
  Trash2, 
  FileAudio, 
  Sparkles, 
  Eye, 
  ExternalLink 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all user meetings
  const fetchMeetings = async () => {
    try {
      const res = await api.get('/meetings');
      setMeetings(res.data.data);
    } catch (err) {
      toast.error('Failed to load meetings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  // Handle meeting deletion
  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation(); // Stop link navigations
    
    if (!window.confirm('Are you sure you want to delete this meeting summary? This action is permanent.')) {
      return;
    }

    try {
      await api.delete(`/meetings/${id}`);
      setMeetings(meetings.filter(m => m.id !== id));
      toast.success('Meeting deleted successfully!');
    } catch (err) {
      toast.error('Failed to delete meeting.');
    }
  };

  // Filter meetings based on search input
  const filteredMeetings = meetings.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.summary?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <Loader message="Fetching your meetings..." fullScreen={false} />;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Meetings & Transcripts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload and review summaries of your voice conversations</p>
        </div>
        <Link 
          to="/upload" 
          className="flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-primary-600/20 active:scale-95 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Upload New Meeting
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Meetings */}
        <div className="p-6 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Summaries</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{meetings.length}</span>
            <span className="text-xs text-primary-500 font-medium">Synced in DB</span>
          </div>
        </div>

        {/* Card 2: Latest Upload Date */}
        <div className="p-6 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Latest Conversation</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-full">
              {meetings.length > 0 ? new Date(meetings[0].created_at).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* Card 3: AI Engine */}
        <div className="p-6 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active AI Modules</p>
          <div className="flex items-center gap-1.5 mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Sparkles className="w-4 h-4 text-primary-500" />
            <span>Whisper-1 & GPT-4o-mini</span>
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search meetings by title or summary content..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
        />
      </div>

      {/* Meetings List */}
      {filteredMeetings.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-850 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <div className="p-4 bg-slate-100 dark:bg-slate-800 w-fit mx-auto rounded-2xl mb-4 text-slate-400">
            <FileAudio className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No meetings found</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-xs mx-auto">
            {searchTerm ? 'No results match your search term.' : 'Get started by uploading and analyzing your first meeting recording!'}
          </p>
          {!searchTerm && (
            <Link 
              to="/upload" 
              className="inline-flex items-center gap-2 mt-6 px-5 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm rounded-xl"
            >
              Upload Meeting
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMeetings.map((meeting) => (
            <div 
              key={meeting.id}
              className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 hover:border-primary-500/50 dark:hover:border-primary-500/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group relative"
            >
              {/* Top details */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(meeting.created_at).toLocaleDateString()}
                  </div>
                  
                  {/* Delete Option */}
                  <button 
                    onClick={(e) => handleDelete(meeting.id, e)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete meeting"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 group-hover:text-primary-500 transition-colors line-clamp-1">
                  {meeting.title}
                </h3>
                
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-6">
                  {meeting.summary || 'Summary is empty or processing...'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link
                  to={`/meetings/${meeting.id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </Link>
                {meeting.audio_url && (
                  <a
                    href={meeting.audio_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
                    title="Open Audio File"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Dashboard;
