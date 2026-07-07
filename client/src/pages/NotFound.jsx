import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl mb-6 text-primary-400">
        <Sparkles className="w-12 h-12 animate-pulse" />
      </div>
      <h1 className="text-4xl font-extrabold text-white mb-2">404 - Page Not Found</h1>
      <p className="text-sm text-slate-400 max-w-sm mb-8">
        Oops! The page you are looking for doesn't exist or has been moved to another path.
      </p>
      <Link 
        to="/" 
        className="flex items-center gap-1.5 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary-600/25 active:scale-95 transition-all duration-200"
      >
        <Home className="w-4 h-4" />
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
