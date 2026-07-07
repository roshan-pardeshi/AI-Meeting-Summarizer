import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Zap, CheckCircle2, ShieldCheck, FileAudio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden selection:bg-primary-500 selection:text-white">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-primary-500/10 via-transparent to-transparent blur-3xl pointer-events-none -z-10"></div>
      
      {/* Top Header */}
      <header className="max-w-6xl mx-auto w-full px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary-600 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary-400 to-indigo-300 bg-clip-text text-transparent">
            Briefly AI
          </span>
        </div>
        <nav className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link 
              to="/dashboard" 
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-primary-600 hover:bg-primary-700 active:scale-95 text-white rounded-xl shadow-lg shadow-primary-600/20 transition-all duration-200"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white px-3 py-2 transition-colors">
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="flex items-center gap-1 px-4 py-2 text-sm font-semibold bg-white hover:bg-slate-100 text-slate-950 active:scale-95 rounded-xl shadow-lg transition-all duration-200"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-4xl mx-auto">
        {/* Banner Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-primary-950/50 border border-primary-500/30 text-primary-300 rounded-full mb-8 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          Powered by GPT-4o Mini & Whisper
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white mb-6">
          Turn your meeting audio into <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-primary-400 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
            Structured Action items
          </span>
        </h1>

        {/* Subhead */}
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Upload any audio recording of your meetings. Get crystal-clear transcripts, concise summaries, decisions made, and assigned action items in seconds.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          <Link 
            to={isAuthenticated ? "/dashboard" : "/register"} 
            className="flex items-center justify-center gap-2 px-8 py-4 text-base font-bold bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white rounded-xl shadow-xl shadow-primary-600/30 hover:shadow-primary-600/40 active:scale-95 transition-all duration-200"
          >
            Summarize Your First Meeting
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a 
            href="#features" 
            className="flex items-center justify-center gap-1 px-8 py-4 text-base font-semibold border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/60 rounded-xl transition-all duration-200"
          >
            How it works
          </a>
        </div>

        {/* Feature Grid */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left pt-12 border-t border-slate-900">
          {/* Card 1 */}
          <div className="p-6 bg-slate-900/50 border border-slate-800/60 rounded-2xl hover:border-slate-700/80 transition-all duration-300 group">
            <div className="p-3 bg-primary-950/40 border border-primary-500/20 text-primary-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition-all duration-300">
              <FileAudio className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Whisper Transcription</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Convert mp3, wav, or m4a audio files into complete, accurate, high-fidelity text in seconds.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 bg-slate-900/50 border border-slate-800/60 rounded-2xl hover:border-slate-700/80 transition-all duration-300 group">
            <div className="p-3 bg-purple-950/40 border border-purple-500/20 text-purple-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition-all duration-300">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">AI Summary & Action Items</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Extract key summaries, vital bullet points, important decisions, and clearly structured action items.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 bg-slate-900/50 border border-slate-800/60 rounded-2xl hover:border-slate-700/80 transition-all duration-300 group">
            <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 text-indigo-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition-all duration-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Secure Storage & PDF Export</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Keep your audio and summary securely in MySQL & Cloudinary. Export summaries into professional PDFs.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-1.5 font-semibold text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-primary-500" />
            Briefly AI &copy; 2026. All rights reserved.
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 cursor-pointer">Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
